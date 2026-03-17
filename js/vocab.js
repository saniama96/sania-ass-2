// 1. Linguistic Data (Your Database)
const vocab = [
    // --- DRINKS ---
    { id: "nai_caa", trad: "奶茶", jyutping: "nai5 caa4", eng: "Milk Tea" },
    { id: "dong_ling_caa", trad: "凍檸茶", jyutping: "dong3 ning4 caa4", eng: "Iced Lemon Tea" },
    { id: "gaa_fe", trad: "咖啡", jyutping: "gaa3 fe1", eng: "Coffee" },
    { id: "yun_yeung", trad: "鴛鴦", jyutping: "jun1 joeng1", eng: "Coffee with Tea" },
    { id: "hung_dau_bing", trad: "紅豆冰", jyutping: "hung4 dau2 bing1", eng: "Red Bean Ice" },
    { id: "hol_lick", trad: "好立克", jyutping: "hou2 laap6 hak1", eng: "Horlicks" },
    { id: "o_waa_tin", trad: "阿華田", jyutping: "o1 waa4 tin4", eng: "Ovaltine" },
    { id: "ling_mat", trad: "檸蜜", jyutping: "ning4 mat6", eng: "Lemon Honey" },

    // --- SNACKS & BUNS ---
    { id: "bo_lo_baau", trad: "菠蘿包", jyutping: "bo1 lo4 baau1", eng: "Pineapple Bun" },
    { id: "daan_taat", trad: "蛋撻", jyutping: "daan6 taat1", eng: "Egg Tart" },
    { id: "sai_do_si", trad: "西多士", jyutping: "sai1 do1 si2", eng: "French Toast" },
    { id: "zyu_paa_baau", trad: "豬扒包", jyutping: "zyu1 paa4 baau1", eng: "Pork Chop Bun" },
    { id: "gei_mei_baau", trad: "雞尾包", jyutping: "gai1 mei5 baau1", eng: "Cocktail Bun" },
    { id: "saan_man_zi", trad: "三文治", jyutping: "saam1 man4 zi6", eng: "Sandwich" },

    // --- MAINS (RICE/NOODLES) ---
    { id: "gon_caau_ngau_ho", trad: "干炒牛河", jyutping: "gon1 caau2 ngau4 ho2", eng: "Beef Chow Fun" },
    { id: "caa_siu_faan", trad: "叉燒飯", jyutping: "caa1 siu1 faan6", eng: "BBQ Pork Rice" },
    { id: "yeung_chow_caau_faan", trad: "揚州炒飯", jyutping: "joeng4 zau1 caau2 faan6", eng: "Yeung Chow Fried Rice" },
    { id: "wan_tan_min", trad: "雲吞麵", jyutping: "wan4 tan1 min6", eng: "Wonton Noodles" },
    { id: "ngau_naam_min", trad: "牛腩麵", jyutping: "ngau4 naam5 min6", eng: "Beef Brisket Noodles" },
    { id: "sat_de_ngau_yuk_min", trad: "沙嗲牛肉麵", jyutping: "saa1 de1 ngau4 juk6 min6", eng: "Satay Beef Noodles" },

    // --- DIM SUM (Optional Extras) ---
    { id: "siu_mai", trad: "燒賣", jyutping: "siu1 maai2", eng: "Siu Mai" },
    { id: "haa_gaau", trad: "蝦餃", jyutping: "haa1 gaau2", eng: "Shrimp Dumpling" },
    { id: "ceung_fan", trad: "腸粉", jyutping: "coeng4 fan2", eng: "Rice Noodle Roll" }
];
