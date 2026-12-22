import "./LanguageMark.css";

/** Marks a site that can be read in Spanish. */
export function LanguageMark() {
  return (
    <span className="language-mark">
      <span aria-hidden="true">ES</span>
      <span className="visually-hidden">en español</span>
    </span>
  );
}
