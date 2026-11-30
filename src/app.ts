import { init_chibis } from "./chibi";
import { init_ui } from "./ui";

const start = (): void => {
    document.documentElement.classList.add("js");
    init_ui();
    init_chibis();
};

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
else start();
