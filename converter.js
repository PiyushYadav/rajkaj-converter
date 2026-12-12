const DEVANAGARI_CONSONANT_RE = /[\u0915-\u0939\u0958-\u095F]/;

function convert_to_unicode() {

    var array_one = new Array(
        "ñ", "Q+Z", "sas", "aa", ")Z", "ZZ", "‘", "’", "“", "”",

        "å", "ƒ", "„", "…", "†", "‡", "ˆ", "‰", "Š", "‹",

        "¶+", "d+", "[+k", "[+", "x+", "T+", "t+", "M+", "<+", "Q+", ";+", "j+", "u+",
        "Ùk", "Ù", "ä", "–", "—", "é", "™", "=kk", "f=k",

        "à", "á", "â", "ã", "ºz", "º", "í", "{k", "{", "=", "«",
        "Nî", "Vî", "Bî", "Mî", "<î", "|", "K", "}",
        "J", "Vª", "Mª", "<ªª", "<ª", "Nª", "Ø", "Ý", "nzZ", "æ", "ç", "Á", "xz", "#", ":",

        "v‚", "vks", "vkS", "vk", "v", "b±", "Ã", "bZ", "b", "m", "Å", ",s", ",", "_",

        "ô", "d", "Dk", "D", "[k", "[", "x", "Xk", "X", "Ä", "?k", "?", "³",
        "p", "Pk", "P", "N", "t", "Tk", "T", ">", "÷", "¥",

        "ê", "ë", "V", "B", "ì", "ï", "M", "<", ".k", ".",
        "r", "Rk", "R", "Fk", "F", ")", "n", "/k", "èk", "/", "Ë", "è", "u", "Uk", "U",

        "i", "Ik", "I", "Q", "¶", "c", "Ck", "C", "Hk", "H", "e", "Ek", "E",
        ";", "¸", "j", "y", "Yk", "Y", "G", "o", "Ok", "O",
        "'k", "'", "\"k", "\"", "l", "Lk", "L", "g",

        "È", "z",
        "Ì", "Í", "Î", "Ï", "Ñ", "Ò", "Ó", "Ô", "Ö", "Û", "Ük", "Ü",

        "‚", "ks", "kS", "k", "h", "q", "w", "`", "s", "S",
        "a", "¡", "%", "W", "•", "·", "∙", "~j", "~ ", "~", "\\", "+", " ः",
        "^", "*", "Þ", "ß", "(", "¼", "½", "¿", "À", "¾", "A", "-", "&", "Œ", "]", "@"
    );

    var array_two = new Array(
        "॰", "QZ+", "sa", "a", "र्द्ध", "Z", "'", "'", "\"", "\"",

        "०", "१", "२", "३", "४", "५", "६", "७", "८", "९",

        "फ़्", "क़", "ख़", "ख़्", "ग़", "ज़्", "ज़", "ड़", "ढ़", "फ़", "य़", "ऱ", "ऩ",
        "त्त", "त्त्", "क्त", "दृ", "कृ", "न्न", "न्न्", "=k", "f=",

        "ह्न", "ह्य", "हृ", "ह्म", "ह्र", "ह्", "द्द", "क्ष", "क्ष्", "त्र", "त्र्",
        "छ्य", "ट्य", "ठ्य", "ड्य", "ढ्य", "द्य", "ज्ञ", "द्व",
        "श्र", "ट्र", "ड्र", "ढ्र", "ढ्र", "छ्र", "क्र", "फ्र", "र्द्र", "द्र", "प्र", "प्र", "ग्र", "रु", "रू",

        "ऑ", "ओ", "औ", "आ", "अ", "ईं", "ई", "ई", "इ", "उ", "ऊ", "ऐ", "ए", "ऋ",

        "क्क", "क", "क", "क्", "ख", "ख्", "ग", "ग", "ग्", "घ", "घ", "घ्", "ङ",
        "च", "च", "च्", "छ", "ज", "ज", "ज्", "झ", "झ्", "ञ",

        "ट्ट", "ट्ठ", "ट", "ठ", "ड्ड", "ड्ढ", "ड", "ढ", "ण", "ण्",
        "त", "त", "त्", "थ", "थ्", "द्ध", "द", "ध", "ध", "ध्", "ध्", "ध्", "न", "न", "न्",

        "प", "प", "प्", "फ", "फ्", "ब", "ब", "ब्", "भ", "भ्", "म", "म", "म्",
        "य", "य्", "र", "ल", "ल", "ल्", "ळ", "व", "व", "व्",
        "श", "श्", "ष", "ष्", "स", "स", "स्", "ह",

        "ीं", "्र",
        "द्द", "ट्ट", "ट्ठ", "ड्ड", "कृ", "भ", "्य", "ड्ढ", "झ्", "×", "श", "श्",

        "ॉ", "ो", "ौ", "ा", "ी", "ु", "ू", "ृ", "े", "ै",
        "ं", "ँ", "ः", "ॅ", "ऽ", "ऽ", "ऽ", "्र", "् ", "्", "?", "़", ":",
        "‘", "’", "“", "”", ";", "(", ")", "{", "}", "=", "।", ".", "-", "॰", ",", "/"
    );

    var array_one_length = array_one.length;
    var input_text = document.getElementById("legacy_text").value;
    var text_size = input_text.length;
    var processed_text = "";
    var sthiti1 = 0;
    var sthiti2 = 0;
    var chale_chalo = 1;
    var max_text_size = 6000;

    while (chale_chalo == 1) {
        sthiti1 = sthiti2;

        if (sthiti2 < (text_size - max_text_size)) {
            sthiti2 += max_text_size;
            var limit2 = sthiti2;
            while (sthiti2 > sthiti1 && input_text.charAt(sthiti2) != " ") { sthiti2--; }
            if (sthiti2 === sthiti1) { sthiti2 = limit2; }
        } else {
            sthiti2 = text_size;
            chale_chalo = 0;
        }

        var modified_substring = input_text.substring(sthiti1, sthiti2);
        Replace_Symbols();
        processed_text += modified_substring;
    }

    document.getElementById("unicode_text").value = processed_text;

    function Replace_Symbols() {
        if (modified_substring != "") {
            for (var input_symbol_idx = 0; input_symbol_idx < array_one_length; input_symbol_idx++) {
                modified_substring = modified_substring.replaceAll(
                    array_one[input_symbol_idx],
                    array_two[input_symbol_idx]
                );
            }

            modified_substring = modified_substring.replaceAll("आॅ", "ऑ");
            modified_substring = modified_substring.replaceAll("ाॅ", "ॉ");
            modified_substring = modified_substring.replace(/±/g, "Zं");
            modified_substring = modified_substring.replace(/Æ/g, "र्f");

            var position_of_i = modified_substring.indexOf("f");
            while (position_of_i != -1) {
                var charecter_next_to_i = modified_substring.charAt(position_of_i + 1);
                modified_substring =
                    modified_substring.slice(0, position_of_i) +
                    charecter_next_to_i + "ि" +
                    modified_substring.slice(position_of_i + 1 + charecter_next_to_i.length);
                position_of_i = modified_substring.indexOf("f", position_of_i + 1);
            }

            modified_substring = modified_substring.replace(/Ç/g, "fa");
            modified_substring = modified_substring.replace(/É/g, "र्fa");

            position_of_i = modified_substring.indexOf("fa");
            while (position_of_i != -1) {
                var charecter_next_to_ip2 = modified_substring.charAt(position_of_i + 2);
                modified_substring =
                    modified_substring.slice(0, position_of_i) +
                    charecter_next_to_ip2 + "िं" +
                    modified_substring.slice(position_of_i + 2 + charecter_next_to_ip2.length);
                position_of_i = modified_substring.indexOf("fa", position_of_i + 2);
            }

            modified_substring = modified_substring.replace(/Ê/g, "ीZ");

            var position_of_wrong_ee = modified_substring.indexOf("ि्");
            while (position_of_wrong_ee != -1) {
                var consonent_next_to_wrong_ee = modified_substring.charAt(position_of_wrong_ee + 2);
                modified_substring =
                    modified_substring.slice(0, position_of_wrong_ee) +
                    "्" + consonent_next_to_wrong_ee + "ि" +
                    modified_substring.slice(position_of_wrong_ee + 2 + consonent_next_to_wrong_ee.length);
                position_of_wrong_ee = modified_substring.indexOf("ि्", position_of_wrong_ee + 2);
            }

            modified_substring = modified_substring.replace(/([ािीुूृेैोौॉ])्र/g, "्र$1");

            var set_of_matras = "अआइईउऊएऐओऔऑािीुूृेैोौॉंःँॅ़";
            var position_of_R = modified_substring.indexOf("Z");

            while (position_of_R != -1) {
                if (position_of_R === 0) {
                    position_of_R = modified_substring.indexOf("Z", 1);
                    continue;
                }

                var probable_position_of_half_r = position_of_R - 1;
                var ch = modified_substring.charAt(probable_position_of_half_r);

                if (/\s/.test(ch)) {
                    position_of_R = modified_substring.indexOf("Z", position_of_R + 1);
                    continue;
                }

                while (probable_position_of_half_r >= 0 && ch !== "" && set_of_matras.includes(ch)) {
                    probable_position_of_half_r--;
                    ch = probable_position_of_half_r >= 0 ? modified_substring.charAt(probable_position_of_half_r) : "";
                }

                while (
                    probable_position_of_half_r >= 2 &&
                    modified_substring.charAt(probable_position_of_half_r - 1) === "्" &&
                    DEVANAGARI_CONSONANT_RE.test(modified_substring.charAt(probable_position_of_half_r - 2))
                ) {
                    probable_position_of_half_r -= 2;
                }

                if (probable_position_of_half_r < 0) {
                    probable_position_of_half_r = 0;
                }

                var syllable = modified_substring.slice(probable_position_of_half_r, position_of_R);
                modified_substring =
                    modified_substring.slice(0, probable_position_of_half_r) +
                    "र्" + syllable +
                    modified_substring.slice(position_of_R + 1);

                position_of_R = modified_substring.indexOf("Z", position_of_R + 1);
            }

            if (typeof modified_substring.normalize === "function") {
                modified_substring = modified_substring.normalize("NFC");
            }
        }
    }
}

function Convert_to_Kritidev_010() {

    var array_one = new Array(
        "‘", "’", "“", "”", "(", ")", "{", "}", "=", "।", "?", "-", "µ", "॰", ",", ".", "/", ":", ";", "् ",
        "०", "१", "२", "३", "४", "५", "६", "७", "८", "९", "×",

        "फ़्", "क़", "ख़्", "ख़", "ग़", "ज़्", "ज़", "ड़", "ढ़", "फ़", "य़", "ऱ", "ऩ",
        "त्त्", "त्त", "क्त", "दृ", "कृ",

        "ह्न", "ह्य", "हृ", "ह्म", "ह्र", "ह्", "द्द", "क्ष्", "क्ष", "त्र्", "त्र", "ज्ञ",
        "छ्य", "ट्य", "ठ्य", "ड्य", "ढ्य", "द्य", "द्व",
        "श्र", "ट्र", "ड्र", "ढ्र", "छ्र", "क्र", "फ्र", "द्र", "प्र", "ग्र", "रु", "रू",
        "्र",

        "ओ", "औ", "आ", "अ", "ई", "इ", "उ", "ऊ", "ऐ", "ए", "ऋ",

        "क्क", "क्", "क", "ख्", "ख", "ग्", "ग", "घ्", "घ", "ङ",
        "च्", "च", "छ", "ज्", "ज", "झ्", "झ", "ञ",

        "ट्ट", "ट्ठ", "ट", "ठ", "ड्ड", "ड्ढ", "ड", "ढ", "ण्", "ण",
        "त्", "त", "थ्", "थ", "द्ध", "द", "ध्", "ध", "न्", "न",

        "प्", "प", "फ्", "फ", "ब्", "ब", "भ्", "भ", "म्", "म",
        "य्", "य", "र", "ल्", "ल", "ळ", "व्", "व",
        "श्", "श", "ष्", "ष", "स्", "स", "ह",

        "ऑ", "ॉ", "ो", "ौ", "ा", "ी", "ु", "ू", "ृ", "े", "ै",
        "ं", "ँ", "ः", "ॅ", "ऽ", "़", "्"
    );

    var array_two = new Array(
        "^", "*", "Þ", "ß", "¼", "½", "¿", "À", "¾", "A", "\\", "&", "&", "Œ", "]", "-", "@", " %", "(", "~ ",
        "å", "ƒ", "„", "…", "†", "‡", "ˆ", "‰", "Š", "‹", "Û",

        "¶+", "d+", "[+", "[+k", "x+", "T+", "t+", "M+", "<+", "Q+", ";+", "j+", "u+",
        "Ù", "Ùk", "ä", "–", "—",

        "à", "á", "â", "ã", "ºz", "º", "í", "{", "{k", "«", "=", "K",
        "Nî", "Vî", "Bî", "Mî", "<î", "|", "}",
        "J", "Vª", "Mª", "<ª", "Nª", "Ø", "Ý", "æ", "ç", "xz", "#", ":",
        "z",

        "vks", "vkS", "vk", "v", "bZ", "b", "m", "Å", ",s", ",", "_",

        "ô", "D", "d", "[", "[k", "X", "x", "?", "?k", "³",
        "P", "p", "N", "T", "t", "÷", ">", "¥",

        "ê", "ë", "V", "B", "ì", "ï", "M", "<", ".", ".k",
        "R", "r", "F", "Fk", ")", "n", "/", "/k", "U", "u",

        "I", "i", "¶", "Q", "C", "c", "H", "Hk", "E", "e",
        "¸", ";", "j", "Y", "y", "G", "O", "o",
        "'", "'k", "\"", "\"k", "L", "l", "g",

        "v‚", "‚", "ks", "kS", "k", "h", "q", "w", "`", "s", "S",
        "a", "¡", "%", "W", "·", "+", "~"
    );

    var array_one_length = array_one.length;
    var input_text = document.getElementById("unicode_text").value;
    var text_size = input_text.length;
    var processed_text = "";
    var sthiti1 = 0;
    var sthiti2 = 0;
    var chale_chalo = 1;
    var max_text_size = 6000;

    while (chale_chalo == 1) {
        sthiti1 = sthiti2;

        if (sthiti2 < (text_size - max_text_size)) {
            sthiti2 += max_text_size;
            var limit2 = sthiti2;
            while (sthiti2 > sthiti1 && input_text.charAt(sthiti2) != " ") { sthiti2--; }
            if (sthiti2 === sthiti1) { sthiti2 = limit2; }
        } else {
            sthiti2 = text_size;
            chale_chalo = 0;
        }

        var modified_substring = input_text.substring(sthiti1, sthiti2);
        Replace_Symbols();
        processed_text += modified_substring;
    }

    document.getElementById("legacy_text").value = processed_text;

    function Replace_Symbols() {
        if (modified_substring != "") {
            modified_substring = modified_substring.replaceAll("आॅ", "ऑ");
            modified_substring = modified_substring.replaceAll("ाॅ", "ॉ");
            modified_substring = modified_substring.replace(/क़/g, "क़");
            modified_substring = modified_substring.replace(/ख़/g, "ख़");
            modified_substring = modified_substring.replace(/ग़/g, "ग़");
            modified_substring = modified_substring.replace(/ज़/g, "ज़");
            modified_substring = modified_substring.replace(/ड़/g, "ड़");
            modified_substring = modified_substring.replace(/ढ़/g, "ढ़");
            modified_substring = modified_substring.replace(/ऩ/g, "ऩ");
            modified_substring = modified_substring.replace(/फ़/g, "फ़");
            modified_substring = modified_substring.replace(/य़/g, "य़");
            modified_substring = modified_substring.replace(/ऱ/g, "ऱ");

            var position_of_f = modified_substring.indexOf("ि");
            while (position_of_f != -1) {
                if (position_of_f === 0) {
                    modified_substring = "f" + modified_substring.slice(1);
                    position_of_f = modified_substring.indexOf("ि", 1);
                    continue;
                }

                var character_left_to_f = modified_substring.charAt(position_of_f - 1);
                modified_substring =
                    modified_substring.slice(0, position_of_f - 1) +
                    "f" + character_left_to_f +
                    modified_substring.slice(position_of_f + 1);

                position_of_f = position_of_f - 1;

                while (position_of_f >= 2 && modified_substring.charAt(position_of_f - 1) === "्") {
                    var cluster_prefix = modified_substring.slice(position_of_f - 2, position_of_f);
                    modified_substring =
                        modified_substring.slice(0, position_of_f - 2) +
                        "f" + cluster_prefix +
                        modified_substring.slice(position_of_f + 1);
                    position_of_f = position_of_f - 2;
                }

                position_of_f = modified_substring.indexOf("ि", position_of_f + 1);
            }

            var set_of_matras = "ािीुूृेैोौॉंःँॅ़";
            var position_of_half_R = modified_substring.indexOf("र्");

            while (position_of_half_R != -1) {
                var probable_position_of_Z = position_of_half_R + 2;

                if (
                    probable_position_of_Z >= modified_substring.length ||
                    !DEVANAGARI_CONSONANT_RE.test(modified_substring.charAt(probable_position_of_Z))
                ) {
                    position_of_half_R = modified_substring.indexOf("र्", position_of_half_R + 2);
                    continue;
                }

                while (
                    probable_position_of_Z + 2 < modified_substring.length &&
                    modified_substring.charAt(probable_position_of_Z + 1) === "्" &&
                    DEVANAGARI_CONSONANT_RE.test(modified_substring.charAt(probable_position_of_Z + 2))
                ) {
                    probable_position_of_Z += 2;
                }

                var next_char = modified_substring.charAt(probable_position_of_Z + 1);
                while (next_char !== "" && set_of_matras.includes(next_char)) {
                    probable_position_of_Z++;
                    next_char = modified_substring.charAt(probable_position_of_Z + 1);
                }

                var syllable = modified_substring.slice(position_of_half_R + 2, probable_position_of_Z + 1);
                modified_substring =
                    modified_substring.slice(0, position_of_half_R) +
                    syllable + "Z" +
                    modified_substring.slice(probable_position_of_Z + 1);

                position_of_half_R = modified_substring.indexOf("र्", probable_position_of_Z);
            }

            for (var input_symbol_idx = 0; input_symbol_idx < array_one_length; input_symbol_idx++) {
                modified_substring = modified_substring.replaceAll(
                    array_one[input_symbol_idx],
                    array_two[input_symbol_idx]
                );
            }
        }
    }
}
