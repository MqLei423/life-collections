import { THEME_STORAGE_KEY } from "@/lib/theme";

// Runs before first paint so a dark-mode user never sees a flash of the light theme.
// Saved choice wins; otherwise follow the OS preference.
const script = `(function(){try{
var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}
if(t==="dark")document.documentElement.classList.add("dark");
}catch(e){}})();`;

export default function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
