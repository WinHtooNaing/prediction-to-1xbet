try {
  const root = document.documentElement;
  const mode =
    localStorage.getItem("matchday-color-mode") === "light" ? "light" : "dark";
  const locale = localStorage.getItem("matchday-locale") === "my" ? "my" : "en";

  root.classList.toggle("dark", mode === "dark");
  root.style.colorScheme = mode;
  root.lang = locale;
} catch {
  document.documentElement.classList.add("dark");
  document.documentElement.style.colorScheme = "dark";
}
