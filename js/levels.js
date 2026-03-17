// Level Configuration definitions
// Separate levels to satisfy modularity requirements
const levels = {
    1: {
        name: "Training Shift",
        msg: "Welcome! Let's start with single orders.",
        requiredScore: 150,
        timeMultiplier: 0.8, // Slower timer
        maxItems: 1, // Easy: Only 1 item per order
        itemPool: ["nai_caa", "bo_lo_baau", "daan_taat", "gaa_fe", "dong_ling_caa"], 
    },
    2: {
        name: "Lunch Rush",
        msg: "It's getting busy! Customers want combo sets.",
        requiredScore: 500,
        timeMultiplier: 1.0, // Normal timer
        maxItems: 2, // Medium: Up to 2 items per order
        itemPool: ["nai_caa", "bo_lo_baau", "daan_taat", "gaa_fe", "dong_ling_caa", "yun_yeung", "sai_do_si", "zyu_paa_baau", "gon_caau_ngau_ho", "siu_mai"],
    },
    3: {
        name: "Night Shift",
        msg: "Expert Mode! Large group orders incoming!",
        requiredScore: 1500,
        timeMultiplier: 1.2, // Fast timer!
        maxItems: 3, // Hard: Up to 3 items per order
        itemPool: null // Null means ALL items
    }
};
