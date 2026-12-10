
const SUPABASE_URL =
    "https://vfdnskrolahazjlfygrj.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_5zqcUSx_-ZkkdfEBSn41JA_-gVG85yu";

if (!window.supabase) {
    throw new Error(
        "Supabase library did not load. Check your internet connection."
    );
}

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
