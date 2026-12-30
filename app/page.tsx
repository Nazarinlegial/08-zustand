import css from "./Home.module.css";
export default function Home() {
  return (
    <main className={css.main}>
      <div className={css.container}>
        <h1 className={css.title}>Welcome to NoteHub</h1>
        <p className={css.description}>
          NoteHub keeps your personal notes together. Capture an idea, make a
          shopping list or record the next steps from a meeting.
        </p>
        <p className={css.description}>
          Open Notes to browse your collection. Search for a phrase, choose a
          tag for a new note or open a card to read the full text.
        </p>
      </div>
    </main>
  );
}
