import { THEME_STORAGE_KEY } from "@/lib/theme";

// Runs before first paint so a dark-mode user never sees a flash of the light theme.
// Light is the default; dark only applies once the user has turned it on.
const script = `(function(){try{
if(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})==="dark")document.documentElement.classList.add("dark");
}catch(e){}})();`;

export default function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
