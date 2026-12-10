const $=id=>document.getElementById(id);function updateCount(){const n=$("legacy_text").value.length+$("unicode_text").value.length;$("lblcount1").textContent="Total Characters: "+n}function flash(s){$("status").textContent=s;setTimeout(()=>$("status").textContent="",1800)}$("toUnicode").addEventListener("click",()=>{convert_to_unicode();updateCount();flash("Converted to Unicode")});$("toLegacy").addEventListener("click",()=>{Convert_to_Kritidev_010();updateCount();flash("Converted to DevLys 010")});$("clear").addEventListener("click",()=>{$("legacy_text").value="";$("unicode_text").value="";updateCount();flash("Cleared")});$("swap").addEventListener("click",()=>{const a=$("legacy_text").value;$("legacy_text").value=$("unicode_text").value;$("unicode_text").value=a;updateCount()});document.querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",async()=>{const v=$(b.dataset.copy).value;try{await navigator.clipboard.writeText(v);flash("Copied")}catch{const e=$(b.dataset.copy);e.select();document.execCommand("copy");flash("Copied")}}));if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js"))}updateCount();
function enableTabAsSpace(textarea) {
    if (!textarea) return;

    textarea.addEventListener("keydown", function (event) {
        if (event.key !== "Tab") return;

        event.preventDefault();

        const start = this.selectionStart;
        const end = this.selectionEnd;

        this.setRangeText(" ", start, end, "end");
        this.dispatchEvent(new Event("input", { bubbles: true }));
    });
}

enableTabAsSpace($("legacy_text"));
enableTabAsSpace($("unicode_text"));
enableTabAsSpace($("fullEditor"));
