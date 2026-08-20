/* =========================================================
   FITELA/ELE
   SISTEMA DE MUSCULAÇÃO PERSONALIZADA
   SCRIPT PRINCIPAL
   ========================================================= */


/* =========================================================
   1. CONFIGURAÇÃO DO SUPABASE
========================================================= */

const SUPABASE_URL = "https://fsklfbchorwanquvsrvi.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Qgz6sZjHVYDrAuprsEVszA_QOX7K4nU";


/* =========================================================
   2. CLIENTE SUPABASE
========================================================= */

let supabaseClient = null;


/* =========================================================
   3. ESTADO DA APLICAÇÃO
========================================================= */

const APP_KEY = "fitela_ele_app";

let currentUser = null;
let currentProfile = null;
let currentView = "dashboard";
let currentWorkout = null;
let activeSession = null;

let workoutWizard = {
    step: 1,
    level: "iniciante",
    objective: "hipertrofia",
    frequency: 3,
    duration: 60,
    focus: "corpo inteiro"
};

let localData = {
    workouts: [],
    completedWorkouts: [],
    progress: [],
    preferences: {}
};


/* =========================================================
   4. EXERCÍCIOS BASE
========================================================= */

const EXERCISES = [
    {
        id: "agachamento",
        name: "Agachamento Livre",
        muscle: "Quadríceps e Glúteos",
        category: "pernas",
        sets: 3,
        reps: "10-12",
        rest: "90s",
        video: "https://www.youtube.com/watch?v=U3HlEF_E9fo",
        instructions: "Mantenha os pés firmes no chão, coluna neutra e desça controlando o movimento. Suba empurrando o chão."
    },
    {
        id: "leg-press",
        name: "Leg Press 45°",
        muscle: "Quadríceps e Glúteos",
        category: "pernas",
        sets: 3,
        reps: "10-12",
        rest: "90s",
        video: "https://www.youtube.com/watch?v=IZxyjW7MPJQ",
        instructions: "Posicione os pés na plataforma, mantenha a lombar apoiada e controle a descida antes de empurrar a plataforma."
    },
    {
        id: "cadeira-extensora",
        name: "Cadeira Extensora",
        muscle: "Quadríceps",
        category: "pernas",
        sets: 3,
        reps: "12-15",
        rest: "60s",
        video: "https://www.youtube.com/watch?v=YyvSf82iiGQ",
        instructions: "Ajuste o banco e o apoio das pernas. Estenda os joelhos de maneira controlada e retorne lentamente."
    },
    {
        id: "mesa-flexora",
        name: "Mesa Flexora",
        muscle: "Posteriores",
        category: "pernas",
        sets: 3,
        reps: "10-15",
        rest: "60s",
        video: "https://www.youtube.com/watch?v=1Tq3QdYUuHs",
        instructions: "Mantenha o quadril apoiado e flexione os joelhos sem realizar movimentos bruscos."
    },
    {
        id: "stiff",
        name: "Stiff com Halteres",
        muscle: "Posteriores e Glúteos",
        category: "pernas",
        sets: 3,
        reps: "10-12",
        rest: "90s",
        video: "https://www.youtube.com/watch?v=CN_7cz3P-1U",
        instructions: "Leve o quadril para trás mantendo a coluna neutra. Desça até sentir alongamento nos posteriores."
    },
    {
        id: "elevacao-pelvica",
        name: "Elevação Pélvica",
        muscle: "Glúteos",
        category: "gluteos",
        sets: 4,
        reps: "10-15",
        rest: "90s",
        video: "https://www.youtube.com/watch?v=SEdqd1n0cvg",
        instructions: "Apoie as costas no banco, empurre o quadril para cima e contraia os glúteos no topo."
    },
    {
        id: "abducao",
        name: "Cadeira Abdutora",
        muscle: "Glúteos",
        category: "gluteos",
        sets: 3,
        reps: "15-20",
        rest: "60s",
        video: "https://www.youtube.com/watch?v=G_8LItOiZ0Q",
        instructions: "Mantenha o tronco estável e abra as pernas de maneira controlada."
    },
    {
        id: "supino-maquina",
        name: "Supino na Máquina",
        muscle: "Peitoral",
        category: "peito",
        sets: 3,
        reps: "10-12",
        rest: "90s",
        video: "https://www.youtube.com/watch?v=FDay9wFe5uE",
        instructions: "Mantenha os ombros estabilizados e empurre as alças para frente sem perder o controle."
    },
    {
        id: "supino-halteres",
        name: "Supino com Halteres",
        muscle: "Peitoral",
        category: "peito",
        sets: 3,
        reps: "8-12",
        rest: "90s",
        video: "https://www.youtube.com/watch?v=VmB1G1K7v94",
        instructions: "Mantenha os pés firmes, escápulas estabilizadas e desça os halteres de forma controlada."
    },
    {
        id: "crucifixo",
        name: "Crucifixo com Halteres",
        muscle: "Peitoral",
        category: "peito",
        sets: 3,
        reps: "12-15",
        rest: "60s",
        video: "https://www.youtube.com/watch?v=eozdVDA78K0",
        instructions: "Abra os braços com leve flexão nos cotovelos e aproxime os halteres contraindo o peito."
    },
    {
        id: "puxada-frontal",
        name: "Puxada Frontal",
        muscle: "Costas",
        category: "costas",
        sets: 3,
        reps: "10-12",
        rest: "90s",
        video: "https://www.youtube.com/watch?v=CAwf7n6Luuc",
        instructions: "Puxe a barra em direção ao peito mantendo o tronco estável e os ombros para baixo."
    },
    {
        id: "remada-baixa",
        name: "Remada Baixa",
        muscle: "Costas",
        category: "costas",
        sets: 3,
        reps: "10-12",
        rest: "90s",
        video: "https://www.youtube.com/watch?v=GZbfZ033f74",
        instructions: "Puxe a pegada em direção ao abdômen aproximando as escápulas."
    },
    {
        id: "remada-halter",
        name: "Remada Unilateral",
        muscle: "Costas",
        category: "costas",
        sets: 3,
        reps: "10-12",
        rest: "75s",
        video: "https://www.youtube.com/watch?v=pYcpY20QaE8",
        instructions: "Apoie uma mão e mantenha o tronco estável. Puxe o halter em direção ao quadril."
    },
    {
        id: "desenvolvimento",
        name: "Desenvolvimento com Halteres",
        muscle: "Ombros",
        category: "ombros",
        sets: 3,
        reps: "8-12",
        rest: "75s",
        video: "https://www.youtube.com/watch?v=qEwKCR5JCog",
        instructions: "Mantenha o abdômen firme e empurre os halteres para cima sem exagerar na extensão dos cotovelos."
    },
    {
        id: "elevacao-lateral",
        name: "Elevação Lateral",
        muscle: "Ombros",
        category: "ombros",
        sets: 3,
        reps: "12-15",
        rest: "60s",
        video: "https://www.youtube.com/watch?v=3VcKaXpzqRo",
        instructions: "Eleve os braços lateralmente até aproximadamente a altura dos ombros, controlando a descida."
    },
    {
        id: "rosca-direta",
        name: "Rosca Direta",
        muscle: "Bíceps",
        category: "bracos",
        sets: 3,
        reps: "10-15",
        rest: "60s",
        video: "https://www.youtube.com/watch?v=ykJmrZ5v0Oo",
        instructions: "Mantenha os cotovelos próximos ao corpo e flexione os braços sem balançar o tronco."
    },
    {
        id: "rosca-martelo",
        name: "Rosca Martelo",
        muscle: "Bíceps",
        category: "bracos",
        sets: 3,
        reps: "10-15",
        rest: "60s",
        video: "https://www.youtube.com/watch?v=zC3nLlEvin4",
        instructions: "Mantenha a pegada neutra e suba os halteres controlando o movimento."
    },
    {
        id: "triceps-polia",
        name: "Tríceps na Polia",
        muscle: "Tríceps",
        category: "bracos",
        sets: 3,
        reps: "10-15",
        rest: "60s",
        video: "https://www.youtube.com/watch?v=2-LAMcpzODU",
        instructions: "Mantenha os cotovelos próximos ao corpo e estenda os braços sem movimentar os ombros."
    },
    {
        id: "triceps-frances",
        name: "Tríceps Francês",
        muscle: "Tríceps",
        category: "bracos",
        sets: 3,
        reps: "10-12",
        rest: "60s",
        video: "https://www.youtube.com/watch?v=ir5PsbniVSc",
        instructions: "Flexione os cotovelos levando o peso para trás da cabeça e retorne controladamente."
    },
    {
        id: "panturrilha",
        name: "Panturrilha em Pé",
        muscle: "Panturrilhas",
        category: "panturrilhas",
        sets: 4,
        reps: "12-20",
        rest: "60s",
        video: "https://www.youtube.com/watch?v=YMmgqO8Jo-k",
        instructions: "Suba o máximo possível sobre a ponta dos pés e desça lentamente."
    },
    {
        id: "abdominal",
        name: "Abdominal",
        muscle: "Abdômen",
        category: "abdomen",
        sets: 3,
        reps: "15-20",
        rest: "45s",
        video: "https://www.youtube.com/watch?v=MKmrqcoCZ-M",
        instructions: "Contraia o abdômen durante todo o movimento e evite puxar o pescoço."
    },
    {
        id: "prancha",
        name: "Prancha",
        muscle: "Abdômen",
        category: "abdomen",
        sets: 3,
        reps: "30-45s",
        rest: "45s",
        video: "https://www.youtube.com/watch?v=pSHjTRCQxIw",
        instructions: "Mantenha o corpo alinhado, abdômen contraído e evite deixar o quadril cair."
    }
];


/* =========================================================
   5. CONFIGURAÇÕES DO TREINO
========================================================= */

const OBJECTIVES = {
    hipertrofia: { name: "Hipertrofia", description: "Ganhar massa muscular e desenvolver a musculatura." },
    emagrecimento: { name: "Emagrecimento", description: "Aumentar o gasto energético mantendo treinamento de força." },
    forca: { name: "Força", description: "Priorizar exercícios básicos e progressão de carga." },
    condicionamento: { name: "Condicionamento", description: "Melhorar resistência muscular e capacidade física." }
};

const LEVELS = {
    iniciante: { name: "Iniciante", exercises: 5, sets: 3 },
    intermediario: { name: "Intermediário", exercises: 7, sets: 3 },
    avancado: { name: "Avançado", exercises: 8, sets: 4 }
};


/* =========================================================
   6. UTILITÁRIOS
========================================================= */

function $(selector) { return document.querySelector(selector); }
function $all(selector) { return Array.from(document.querySelectorAll(selector)); }

function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function uid(prefix = "id") {
    return prefix + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
}

function formatDate(date = new Date()) {
    return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(date));
}

function formatDateTime(date = new Date()) {
    return new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"
    }).format(new Date(date));
}

function shuffle(array) { return [...array].sort(() => Math.random() - 0.5); }

function youtubeId(url) {
    if (!url) return "";
    const match = String(url).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&?/]+)/);
    return match ? match[1] : "";
}

function youtubeEmbed(url) {
    const id = youtubeId(url);
    return id ? `https://www.youtube.com/embed/${id}` : "";
}


/* =========================================================
   7. TOAST & MODAL
========================================================= */

let toastTimer = null;

function showToast(message, type = "normal") {
    const toast = $("#toast");
    if (!toast) return;

    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.style.background = type === "error" ? "#dc2626" : type === "success" ? "#16a34a" : "#17131f";
    toast.classList.add("show");

    toastTimer = setTimeout(() => { toast.classList.remove("show"); }, 3500);
}

function openModal(html) {
    const modal = $("#modal");
    const content = $("#modalContent");
    if (!modal || !content) return;
    content.innerHTML = html;
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
}

function closeModal() {
    const modal = $("#modal");
    if (!modal) return;
    modal.classList.add("hidden");
    document.body.style.overflow = "";
}


/* =========================================================
   8. LOCAL STORAGE
========================================================= */

function storageKey() {
    return currentUser && currentUser.id ? `${APP_KEY}_${currentUser.id}` : APP_KEY;
}

function loadLocalData() {
    try {
        const saved = localStorage.getItem(storageKey());
        if (!saved) {
            localData = { workouts: [], completedWorkouts: [], progress: [], preferences: {} };
            return;
        }
        const parsed = JSON.parse(saved);
        localData = {
            workouts: Array.isArray(parsed.workouts) ? parsed.workouts : [],
            completedWorkouts: Array.isArray(parsed.completedWorkouts) ? parsed.completedWorkouts : [],
            progress: Array.isArray(parsed.progress) ? parsed.progress : [],
            preferences: parsed.preferences && typeof parsed.preferences === "object" ? parsed.preferences : {}
        };
    } catch (error) {
        console.error("FitEla/Ele: erro ao carregar dados locais.", error);
        localData = { workouts: [], completedWorkouts: [], progress: [], preferences: {} };
    }
}

function saveLocalData() {
    try {
        localStorage.setItem(storageKey(), JSON.stringify(localData));
    } catch (error) {
        console.error("FitEla/Ele: erro ao salvar dados locais.", error);
    }
}


/* =========================================================
   9. SUPABASE BASE & PERFIL
========================================================= */

function initializeSupabase() {
    console.log("========== FITELA/ELE ==========");
    if (!window.supabase || typeof window.supabase.createClient !== "function" || !SUPABASE_URL || !SUPABASE_ANON_KEY) {
        console.error("FitEla/Ele: Supabase não pôde ser carregado.");
        return false;
    }
    try {
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        console.log("FitEla/Ele: Supabase inicializado.");
        return true;
    } catch (error) {
        console.error("FitEla/Ele: erro na conexão Supabase.", error);
        supabaseClient = null;
        return false;
    }
}

function buildLocalProfile(user) {
    const metadata = user?.user_metadata || {};
    return {
        id: user?.id || uid("local"),
        name: metadata.full_name || metadata.name || user?.email?.split("@")[0] || "Aluno",
        email: user?.email || "",
        sex: localData.preferences.sex || null,
        level: localData.preferences.level || "iniciante",
        onboardingComplete: localData.preferences.onboardingComplete || false,
        objective: localData.preferences.objective || "hipertrofia",
        frequency: localData.preferences.frequency || 3,
        duration: localData.preferences.duration || 60,
        focus: localData.preferences.focus || "corpo inteiro"
    };
}

async function loadProfile(user) {
    currentProfile = buildLocalProfile(user);
    if (!supabaseClient || !user) return currentProfile;

    try {
        const result = await supabaseClient.from("profiles").select("*").eq("user_id", user.id).maybeSingle();
        if (result.data) {
            currentProfile = {
                ...currentProfile,
                name: result.data.name || currentProfile.name,
                sex: result.data.sex ?? currentProfile.sex,
                level: result.data.level || currentProfile.level,
                onboardingComplete: !!result.data.onboarding_complete
            };
        } else if (!result.error) {
            await supabaseClient.from("profiles").insert({ user_id: user.id, name: currentProfile.name, onboarding_complete: false });
        }
    } catch (error) {
        console.warn("FitEla/Ele: Erro ao ler perfil do banco.", error);
    }
    return currentProfile;
}

async function saveProfile() {
    if (!currentUser || !currentProfile) return;
    localData.preferences = { ...localData.preferences, ...currentProfile };
    saveLocalData();

    if (!supabaseClient) return;
    try {
        await supabaseClient.from("profiles").upsert({
            user_id: currentUser.id,
            name: currentProfile.name,
            sex: currentProfile.sex,
            level: currentProfile.level,
            onboarding_complete: currentProfile.onboardingComplete,
            updated_at: new Date().toISOString()
        }, { onConflict: "user_id" });
    } catch (error) {
        console.warn("FitEla/Ele: Erro ao salvar perfil.", error);
    }
}


/* =========================================================
   10. AUTENTICAÇÃO
========================================================= */

async function loginUser(email, password) {
    if (!supabaseClient) return showToast("Supabase indisponível.", "error");
    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({ email: email.trim(), password });
        if (error) return showToast(error.message || "Erro de login.", "error");
        currentUser = data.user;
        await startAuthenticatedApp();
        return true;
    } catch (error) {
        showToast("Erro inesperado no login.", "error");
        return false;
    }
}

async function signupUser(name, email, password) {
    if (!supabaseClient) return showToast("Supabase indisponível.", "error");
    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email: email.trim(), password, options: { data: { full_name: name.trim(), name: name.trim() } }
        });
        if (error) return showToast(error.message, "error");

        if (data.user) {
            currentUser = data.user;
            loadLocalData();
            currentProfile = buildLocalProfile(data.user);
            currentProfile.name = name.trim();
            await saveProfile();

            if (!data.session) {
                showToast("Conta criada! Verifique seu e-mail.", "success");
                switchAuthTab("login");
                return true;
            }
            await startAuthenticatedApp();
            return true;
        }
    } catch (error) {
        showToast("Erro ao cadastrar.", "error");
    }
}

async function logoutUser() {
    try { if (supabaseClient) await supabaseClient.auth.signOut(); } 
    catch (e) { console.warn(e); } 
    finally {
        currentUser = null; currentProfile = null; currentWorkout = null; activeSession = null;
        showAuthScreen();
    }
}


/* =========================================================
   11. TELAS E NAVEGAÇÃO
========================================================= */

function showAuthScreen() {
    $("#authScreen")?.classList.remove("hidden");
    $("#appScreen")?.classList.add("hidden");
}

function showAppScreen() {
    $("#authScreen")?.classList.add("hidden");
    $("#appScreen")?.classList.remove("hidden");
}

function switchAuthTab(tab) {
    $all("[data-auth-tab]").forEach(btn => btn.classList.toggle("active", btn.dataset.authTab === tab));
    $("#loginForm")?.classList.toggle("hidden", tab !== "login");
    $("#signupForm")?.classList.toggle("hidden", tab !== "signup");
}

async function startAuthenticatedApp() {
    if (!currentUser) return showAuthScreen();

    loadLocalData();
    await loadProfile(currentUser);
    await loadWorkoutsFromSupabase();
    await loadHistoryFromSupabase(); // ETAPA 5
    await loadProgressFromSupabase(); // ETAPA 5

    currentView = "dashboard";
    showAppScreen();
    updateUserInterface();
    renderCurrentView();
}

function updateUserInterface() {
    const el = $("#currentUserName");
    if (el) el.textContent = currentProfile?.name || currentUser?.email || "Aluno";
}

function navigate(view) {
    const valid = ["dashboard", "workouts", "wizard", "active-workout", "history", "progress", "profile"];
    currentView = valid.includes(view) ? view : "dashboard";
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateNavigation() {
    $all("[data-view]").forEach(btn => {
        if (btn.classList.contains("nav-button")) {
            btn.classList.toggle("active", btn.dataset.view === currentView);
        }
    });
}


/* =========================================================
   12. BANCO DE DADOS: OPERAÇÕES DA APLICAÇÃO
========================================================= */

// Preferences & Assessment
async function saveAssessmentAndPreferences() {
    if (!currentUser) return false;

    if (currentProfile) {
        currentProfile.level = workoutWizard.level;
        currentProfile.objective = workoutWizard.objective;
        currentProfile.frequency = workoutWizard.frequency;
        currentProfile.duration = workoutWizard.duration;
        currentProfile.focus = workoutWizard.focus;
        currentProfile.onboardingComplete = true;
    }

    localData.preferences = { ...localData.preferences, ...currentProfile };
    saveLocalData();

    if (!supabaseClient) return true;

    try {
        await supabaseClient.from("user_preferences").upsert({
            user_id: currentUser.id,
            level: workoutWizard.level,
            objective: workoutWizard.objective,
            frequency: workoutWizard.frequency,
            duration: workoutWizard.duration,
            focus: workoutWizard.focus,
            updated_at: new Date().toISOString()
        }, { onConflict: "user_id" });

        await supabaseClient.from("assessments").insert({
            user_id: currentUser.id,
            responses: { ...workoutWizard },
            created_at: new Date().toISOString()
        });

        await supabaseClient.from("profiles").update({ onboarding_complete: true, level: workoutWizard.level }).eq("user_id", currentUser.id);
        return true;
    } catch (error) {
        console.error("FitEla/Ele: Erro ao salvar assessment:", error.message);
        return false;
    }
}

// Workouts
async function saveWorkoutToSupabase(workoutData) {
    if (!supabaseClient || !currentUser) return null;
    try {
        const { data, error } = await supabaseClient.from("workouts").insert({
            user_id: currentUser.id,
            name: workoutData.name,
            focus: workoutData.focus,
            level: workoutData.level,
            exercises: workoutData.exercises,
            created_at: new Date().toISOString()
        }).select().single();

        if (error) throw error;
        return data;
    } catch (error) {
        console.error("Erro ao salvar treino:", error.message);
        return null;
    }
}

async function loadWorkoutsFromSupabase() {
    if (!supabaseClient || !currentUser) return;
    try {
        const { data, error } = await supabaseClient.from("workouts").select("*").eq("user_id", currentUser.id).order("created_at", { ascending: false });
        if (error) throw error;
        if (data) {
            localData.workouts = data.map(w => ({
                id: w.id, name: w.name, focus: w.focus, level: w.level, created_at: w.created_at, exercises: w.exercises || []
            }));
            saveLocalData();
        }
    } catch (error) { console.warn("Erro ao carregar treinos:", error.message); }
}

async function deleteWorkoutFromSupabase(workoutId) {
    if (!supabaseClient || !currentUser) return true;
    try {
        const { error } = await supabaseClient.from("workouts").delete().eq("id", workoutId).eq("user_id", currentUser.id);
        if (error) throw error;
        return true;
    } catch (error) { return false; }
}

// ETAPA 5: History (workout_history)
async function saveHistoryToSupabase(historyRecord) {
    if (!supabaseClient || !currentUser) return null;
    try {
        const { data, error } = await supabaseClient.from("workout_history").insert({
            user_id: currentUser.id,
            workout_name: historyRecord.workoutName,
            duration_minutes: historyRecord.durationMinutes,
            exercises_logged: historyRecord.exercisesLogged,
            created_at: new Date().toISOString()
        }).select().single();

        if (error) throw error;
        return data;
    } catch (error) {
        console.error("Erro ao salvar histórico no Supabase:", error.message);
        return null;
    }
}

async function loadHistoryFromSupabase() {
    if (!supabaseClient || !currentUser) return;
    try {
        const { data, error } = await supabaseClient.from("workout_history").select("*").eq("user_id", currentUser.id).order("created_at", { ascending: false });
        if (error) throw error;
        if (data) {
            localData.completedWorkouts = data.map(h => ({
                id: h.id,
                workoutName: h.workout_name,
                date: formatDate(h.created_at),
                dateTime: formatDateTime(h.created_at),
                durationMinutes: h.duration_minutes,
                exercisesLogged: h.exercises_logged || []
            }));
            saveLocalData();
        }
    } catch (error) { console.warn("Erro ao carregar histórico:", error.message); }
}

// ETAPA 5: Progress (progress)
async function saveProgressToSupabase(weightVal) {
    if (!supabaseClient || !currentUser) return null;
    try {
        const { data, error } = await supabaseClient.from("progress").insert({
            user_id: currentUser.id,
            weight: weightVal,
            created_at: new Date().toISOString()
        }).select().single();

        if (error) throw error;
        return data;
    } catch (error) {
        console.error("Erro ao salvar progresso no Supabase:", error.message);
        return null;
    }
}

async function loadProgressFromSupabase() {
    if (!supabaseClient || !currentUser) return;
    try {
        const { data, error } = await supabaseClient.from("progress").select("*").eq("user_id", currentUser.id).order("created_at", { ascending: false });
        if (error) throw error;
        if (data) {
            localData.progress = data.map(p => ({
                id: p.id,
                date: formatDate(p.created_at),
                weight: parseFloat(p.weight).toFixed(1)
            }));
            saveLocalData();
        }
    } catch (error) { console.warn("Erro ao carregar progresso:", error.message); }
}


/* =========================================================
   13. RENDERIZADORES DE TELA
========================================================= */

function renderCurrentView() {
    const main = $("#mainContent");
    if (!main) return;
    updateNavigation();

    switch (currentView) {
        case "dashboard": renderDashboard(); break;
        case "workouts": renderWorkouts(); break;
        case "wizard": renderWizard(); break;
        case "active-workout": renderActiveWorkout(); break;
        case "history": renderHistory(); break;
        case "progress": renderProgress(); break;
        case "profile": renderProfile(); break;
        default: renderDashboard();
    }
}

function renderDashboard() {
    const main = $("#mainContent");
    const name = currentProfile?.name || "Aluno";
    const completed = localData.completedWorkouts.length;
    const totalWorkouts = localData.workouts.length;
    const lastWorkout = localData.workouts[0];

    main.innerHTML = `
        <div class="page-header">
            <div>
                <span class="tag">FITELA/ELE</span>
                <h1>Olá, ${escapeHTML(name)} 👋</h1>
                <p>Vamos continuar sua evolução?</p>
            </div>
            <button class="btn btn-primary" data-action="new-workout">+ Criar Treino</button>
        </div>

        <section class="hero-card">
            <span class="tag">TREINAMENTO PERSONALIZADO</span>
            <h2>Seu treino. Seu objetivo. Sua evolução.</h2>
            <p>O FitEla/Ele organiza seus treinos de acordo com seu nível e objetivo com acompanhamento em tempo real.</p>
            ${lastWorkout
                ? `<button class="btn btn-secondary" data-action="start-workout" data-id="${lastWorkout.id}">▶ Treinar Agora: ${escapeHTML(lastWorkout.name)}</button>`
                : `<button class="btn btn-secondary" data-action="new-workout">Gerar Meu Primeiro Treino</button>`}
        </section>

        <div class="stats-grid">
            <div class="stat-card"><span class="stat-value">${completed}</span><span class="stat-label">Treinos Concluídos</span></div>
            <div class="stat-card"><span class="stat-value">${totalWorkouts}</span><span class="stat-label">Fichas de Treino</span></div>
            <div class="stat-card"><span class="stat-value">${localData.progress.length}</span><span class="stat-label">Registros de Peso</span></div>
        </div>

        <section class="recent-section">
            <h3>Seus Treinos Recentes</h3>
            ${localData.workouts.length === 0
                ? `<p class="empty-msg">Nenhum treino criado ainda. Clique em "Criar Treino" para gerar um!</p>`
                : `<div class="workout-grid">
                    ${localData.workouts.slice(0, 3).map(w => `
                        <div class="workout-card">
                            <h4>${escapeHTML(w.name)}</h4>
                            <p><strong>Foco:</strong> ${escapeHTML(w.focus)} | <strong>Exercícios:</strong> ${w.exercises.length}</p>
                            <div class="card-actions">
                                <button class="btn btn-primary btn-sm" data-action="start-workout" data-id="${w.id}">Iniciar</button>
                            </div>
                        </div>
                    `).join("")}
                </div>`}
        </section>
    `;
}

function renderWizard() {
    const main = $("#mainContent");
    main.innerHTML = `
        <div class="page-header">
            <h1>Gerador de Treinos Customizados</h1>
            <p>Passo ${workoutWizard.step} de 3</p>
        </div>

        <div class="wizard-card">
            ${workoutWizard.step === 1 ? `
                <h3>1. Qual o seu Nível de Experiência e Objetivo?</h3>
                <div class="form-group">
                    <label>Nível:</label>
                    <select id="wizLevel">
                        <option value="iniciante" ${workoutWizard.level === "iniciante" ? "selected" : ""}>Iniciante</option>
                        <option value="intermediario" ${workoutWizard.level === "intermediario" ? "selected" : ""}>Intermediário</option>
                        <option value="avancado" ${workoutWizard.level === "avancado" ? "selected" : ""}>Avançado</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Objetivo Principal:</label>
                    <select id="wizObjective">
                        ${Object.keys(OBJECTIVES).map(k => `<option value="${k}" ${workoutWizard.objective === k ? "selected" : ""}>${OBJECTIVES[k].name}</option>`).join("")}
                    </select>
                </div>
                <button class="btn btn-primary" data-action="wiz-next">Próximo Passo ➔</button>
            ` : workoutWizard.step === 2 ? `
                <h3>2. Qual o seu Foco de Treino?</h3>
                <div class="form-group">
                    <label>Grupamento Foco:</label>
                    <select id="wizFocus">
                        <option value="corpo inteiro">Corpo Inteiro (Full Body)</option>
                        <option value="pernas">Pernas e Membros Inferiores</option>
                        <option value="peito">Peitoral e Tríceps</option>
                        <option value="costas">Costas e Bíceps</option>
                        <option value="ombros">Ombros e Braços</option>
                    </select>
                </div>
                <div class="wizard-buttons">
                    <button class="btn btn-secondary" data-action="wiz-prev">Voltar</button>
                    <button class="btn btn-primary" data-action="wiz-next">Próximo Passo ➔</button>
                </div>
            ` : `
                <h3>3. Confirmar e Gerar</h3>
                <p>Geraremos um treino sob medida com base nas suas preferências escolhidas.</p>
                <div class="wizard-buttons">
                    <button class="btn btn-secondary" data-action="wiz-prev">Voltar</button>
                    <button class="btn btn-success" data-action="generate-workout">🔨 Gerar Treino</button>
                </div>
            `}
        </div>
    `;
}

async function generateNewWorkout() {
    const config = LEVELS[workoutWizard.level] || LEVELS.iniciante;
    let pool = [...EXERCISES];

    if (workoutWizard.focus !== "corpo inteiro") {
        const filtered = pool.filter(e => e.category === workoutWizard.focus);
        if (filtered.length >= 3) pool = filtered;
    }

    const selectedExercises = shuffle(pool).slice(0, config.exercises);

    const tempWorkout = {
        name: `Treino ${workoutWizard.focus.toUpperCase()} (${LEVELS[workoutWizard.level].name})`,
        focus: workoutWizard.focus,
        level: workoutWizard.level,
        exercises: selectedExercises.map(e => ({ ...e, setsCount: config.sets }))
    };

    const savedDbRecord = await saveWorkoutToSupabase(tempWorkout);

    const newWorkout = {
        id: savedDbRecord ? savedDbRecord.id : uid("workout"),
        ...tempWorkout,
        created_at: savedDbRecord ? savedDbRecord.created_at : new Date().toISOString()
    };

    localData.workouts.unshift(newWorkout);
    saveLocalData();
    showToast("Treino gerado e salvo com sucesso!", "success");
    navigate("workouts");
}

function renderWorkouts() {
    const main = $("#mainContent");
    main.innerHTML = `
        <div class="page-header">
            <div>
                <h1>Meus Treinos</h1>
                <p>Gerencie suas fichas e rotinas de exercícios</p>
            </div>
            <button class="btn btn-primary" data-action="new-workout">+ Novo Treino</button>
        </div>

        ${localData.workouts.length === 0
            ? `<p class="empty-msg">Você não possui treinos cadastrados.</p>`
            : `<div class="workout-list">
                ${localData.workouts.map(w => `
                    <div class="workout-card-detail">
                        <div class="workout-header">
                            <h3>${escapeHTML(w.name)}</h3>
                            <div>
                                <button class="btn btn-primary btn-sm" data-action="start-workout" data-id="${w.id}">Iniciar</button>
                                <button class="btn btn-danger btn-sm" data-action="delete-workout" data-id="${w.id}">Excluir</button>
                            </div>
                        </div>
                        <ul class="exercise-preview-list">
                            ${w.exercises.map(ex => `
                                <li>
                                    <span><strong>${escapeHTML(ex.name)}</strong> - ${ex.setsCount || 3}x ${ex.reps}</span>
                                    ${ex.video ? `<button class="btn-link" data-action="view-video" data-url="${ex.video}">▶ Vídeo Execução</button>` : ""}
                                </li>
                            `).join("")}
                        </ul>
                    </div>
                `).join("")}
            </div>`}
    `;
}

function startWorkoutSession(workoutId) {
    const workout = localData.workouts.find(w => String(w.id) === String(workoutId));
    if (!workout) return showToast("Treino não encontrado.", "error");

    activeSession = {
        workoutId: workout.id,
        name: workout.name,
        startTime: new Date(),
        completedExercises: []
    };
    navigate("active-workout");
}

function renderActiveWorkout() {
    const main = $("#mainContent");
    if (!activeSession) {
        main.innerHTML = `<p>Nenhum treino em andamento. <button class="btn btn-primary" data-action="nav" data-target="workouts">Voltar aos Treinos</button></p>`;
        return;
    }

    const workout = localData.workouts.find(w => String(w.id) === String(activeSession.workoutId));

    main.innerHTML = `
        <div class="page-header">
            <div>
                <span class="tag tag-live">● EM ANDAMENTO</span>
                <h1>${escapeHTML(workout.name)}</h1>
            </div>
            <button class="btn btn-success" data-action="finish-session">✔ Finalizar Treino</button>
        </div>

        <div class="active-exercises-list">
            ${workout.exercises.map((ex, idx) => `
                <div class="active-exercise-card">
                    <div class="exercise-title-bar">
                        <h4>${idx + 1}. ${escapeHTML(ex.name)}</h4>
                        <span class="badge">${ex.muscle}</span>
                    </div>
                    <p class="instruction-text">${escapeHTML(ex.instructions)}</p>
                    <div class="exercise-inputs">
                        <label>Carga Utilizada (kg): 
                            <input type="number" id="weight_${ex.id}" placeholder="Ex: 20" min="0" step="0.5">
                        </label>
                        <label>Séries Realizadas: 
                            <input type="number" id="sets_${ex.id}" value="${ex.setsCount || 3}" min="1">
                        </label>
                    </div>
                </div>
            `).join("")}
        </div>
    `;
}

async function finishWorkoutSession() {
    if (!activeSession) return;

    const workout = localData.workouts.find(w => String(w.id) === String(activeSession.workoutId));
    const endTime = new Date();

    const tempRecord = {
        workoutName: activeSession.name,
        durationMinutes: Math.round((endTime - activeSession.startTime) / 60000) || 1,
        exercisesLogged: workout.exercises.map(ex => {
            const weightInput = $(`#weight_${ex.id}`);
            const setsInput = $(`#sets_${ex.id}`);
            return {
                name: ex.name,
                weight: weightInput ? weightInput.value || "0" : "0",
                sets: setsInput ? setsInput.value || ex.setsCount : ex.setsCount
            };
        })
    };

    // ETAPA 5: Salva no Supabase
    const savedRecord = await saveHistoryToSupabase(tempRecord);

    const record = {
        id: savedRecord ? savedRecord.id : uid("completed"),
        ...tempRecord,
        date: formatDate(endTime),
        dateTime: formatDateTime(endTime)
    };

    localData.completedWorkouts.unshift(record);
    saveLocalData();

    activeSession = null;
    showToast("Treino concluído e registrado no histórico!", "success");
    navigate("history");
}

function renderHistory() {
    const main = $("#mainContent");
    main.innerHTML = `
        <div class="page-header">
            <h1>Histórico de Treinos</h1>
            <p>Seus treinos finalizados e acompanhamento de carga</p>
        </div>

        ${localData.completedWorkouts.length === 0
            ? `<p class="empty-msg">Nenhum treino concluído ainda.</p>`
            : `<div class="history-list">
                ${localData.completedWorkouts.map(h => `
                    <div class="history-card">
                        <div class="history-header">
                            <h3>${escapeHTML(h.workoutName)}</h3>
                            <span class="date">${escapeHTML(h.dateTime || h.date)}</span>
                        </div>
                        <p><strong>Duração:</strong> ~${h.durationMinutes} min</p>
                        <div class="history-details">
                            <ul>
                                ${h.exercisesLogged.map(ex => `
                                    <li>${escapeHTML(ex.name)}: ${ex.sets} séries x ${ex.weight} kg</li>
                                `).join("")}
                            </ul>
                        </div>
                    </div>
                `).join("")}
            </div>`}
    `;
}

function renderProgress() {
    const main = $("#mainContent");
    main.innerHTML = `
        <div class="page-header">
            <h1>Evolução Corporal</h1>
            <p>Acompanhe o registro do seu peso e medidas</p>
        </div>

        <div class="progress-container">
            <div class="card add-progress-card">
                <h3>Registrar Novo Peso</h3>
                <form id="progressForm">
                    <div class="form-group">
                        <label>Peso (kg):</label>
                        <input type="number" id="weightVal" step="0.1" required placeholder="ex: 75.5">
                    </div>
                    <button type="submit" class="btn btn-primary">Registrar</button>
                </form>
            </div>

            <div class="card history-progress-card">
                <h3>Histórico de Medições</h3>
                ${localData.progress.length === 0
                    ? `<p class="empty-msg">Nenhum registro encontrado.</p>`
                    : `<table class="data-table">
                        <thead>
                            <tr>
                                <th>Data</th>
                                <th>Peso (kg)</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${localData.progress.map(p => `
                                <tr>
                                    <td>${escapeHTML(p.date)}</td>
                                    <td>${escapeHTML(p.weight)} kg</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>`}
            </div>
        </div>
    `;
}

function renderProfile() {
    const main = $("#mainContent");
    main.innerHTML = `
        <div class="page-header">
            <h1>Meu Perfil</h1>
            <p>Suas informações e preferências</p>
        </div>

        <div class="profile-card">
            <form id="profileForm">
                <div class="form-group">
                    <label>Nome Completo:</label>
                    <input type="text" id="profName" value="${escapeHTML(currentProfile.name)}">
                </div>
                <div class="form-group">
                    <label>E-mail:</label>
                    <input type="email" value="${escapeHTML(currentProfile.email)}" disabled>
                </div>
                <div class="form-group">
                    <label>Nível Padrão:</label>
                    <select id="profLevel">
                        <option value="iniciante" ${currentProfile.level === "iniciante" ? "selected" : ""}>Iniciante</option>
                        <option value="intermediario" ${currentProfile.level === "intermediario" ? "selected" : ""}>Intermediário</option>
                        <option value="avancado" ${currentProfile.level === "avancado" ? "selected" : ""}>Avançado</option>
                    </select>
                </div>
                <button type="submit" class="btn btn-primary">Salvar Alterações</button>
            </form>

            <hr style="margin: 20px 0;">
            <button class="btn btn-danger" data-action="logout">Sair da Conta</button>
        </div>
    `;
}


/* =========================================================
   14. DELEGAÇÃO DE EVENTOS GLOBAIS
========================================================= */

function attachGlobalEvents() {
    document.addEventListener("click", async e => {
        const tabBtn = e.target.closest("[data-auth-tab]");
        if (tabBtn) return switchAuthTab(tabBtn.dataset.authTab);

        const navBtn = e.target.closest("[data-view]");
        if (navBtn) return navigate(navBtn.dataset.view);

        const actionBtn = e.target.closest("[data-action]");
        if (actionBtn) {
            const action = actionBtn.dataset.action;

            if (action === "new-workout") {
                workoutWizard.step = 1;
                navigate("wizard");
            } else if (action === "wiz-next") {
                if (workoutWizard.step === 1) {
                    workoutWizard.level = $("#wizLevel")?.value || workoutWizard.level;
                    workoutWizard.objective = $("#wizObjective")?.value || workoutWizard.objective;
                } else if (workoutWizard.step === 2) {
                    workoutWizard.focus = $("#wizFocus")?.value || workoutWizard.focus;
                }
                workoutWizard.step++;
                renderWizard();
            } else if (action === "wiz-prev") {
                workoutWizard.step--;
                renderWizard();
            } else if (action === "generate-workout") {
                const saved = await saveAssessmentAndPreferences();
                if (saved) await generateNewWorkout();
            } else if (action === "start-workout") {
                startWorkoutSession(actionBtn.dataset.id);
            } else if (action === "delete-workout") {
                if (confirm("Deseja realmente remover este treino?")) {
                    const workoutId = actionBtn.dataset.id;
                    await deleteWorkoutFromSupabase(workoutId);
                    localData.workouts = localData.workouts.filter(w => String(w.id) !== String(workoutId));
                    saveLocalData();
                    renderWorkouts();
                    showToast("Treino removido.", "normal");
                }
            } else if (action === "finish-session") {
                await finishWorkoutSession();
            } else if (action === "view-video") {
                const url = actionBtn.dataset.url;
                const embed = youtubeEmbed(url);
                if (embed) {
                    openModal(`
                        <div class="video-modal">
                            <iframe src="${embed}" frameborder="0" allowfullscreen></iframe>
                            <br><br>
                            <button class="btn btn-secondary" onclick="closeModal()">Fechar</button>
                        </div>
                    `);
                } else {
                    window.open(url, "_blank");
                }
            } else if (action === "logout") {
                logoutUser();
            }
        }
    });

    document.addEventListener("submit", async e => {
        if (e.target.id === "loginForm") {
            e.preventDefault();
            await loginUser($("#loginEmail").value, $("#loginPassword").value);
        } else if (e.target.id === "signupForm") {
            e.preventDefault();
            await signupUser($("#signupName").value, $("#signupEmail").value, $("#signupPassword").value);
        } else if (e.target.id === "progressForm") {
            e.preventDefault();
            const weightVal = $("#weightVal").value;
            if (weightVal) {
                const parsedWeight = parseFloat(weightVal).toFixed(1);
                
                // ETAPA 5: Salva no Supabase
                const savedProgress = await saveProgressToSupabase(parsedWeight);

                localData.progress.unshift({
                    id: savedProgress ? savedProgress.id : uid("prog"),
                    date: formatDate(new Date()),
                    weight: parsedWeight
                });

                saveLocalData();
                showToast("Registro adicionado!", "success");
                renderProgress();
            }
        } else if (e.target.id === "profileForm") {
            e.preventDefault();
            if (currentProfile) {
                currentProfile.name = $("#profName").value;
                currentProfile.level = $("#profLevel").value;
                await saveProfile();
                updateUserInterface();
                showToast("Perfil atualizado!", "success");
            }
        }
    });
}


/* =========================================================
   15. INICIALIZAÇÃO NO CARREGAMENTO DA PÁGINA
========================================================= */

document.addEventListener("DOMContentLoaded", async () => {
    initializeSupabase();
    attachGlobalEvents();

    if (supabaseClient) {
        const { data } = await supabaseClient.auth.getSession();
        if (data && data.session) {
            currentUser = data.session.user;
            await startAuthenticatedApp();
            return;
        }
    }

    showAuthScreen();
});