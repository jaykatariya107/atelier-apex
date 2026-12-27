import { useState } from 'react';
import { Status } from '../components/Stories';
import { search, useAsync } from '../lib/guardian';

export default function Game() {
  const [round, setRound] = useState(1);
  const [guess, setGuess] = useState(2015);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);

  const { data, error } = useAsync(async (signal) => {
    const year = 2006 + Math.floor(Math.random() * 20);
    const r = await search({ section: 'fashion', 'from-date': `${year}-01-01`, 'to-date': `${year}-12-31`, 'page-size': '50' }, signal);
    const fair = r.results.filter((s) => !/\b20\d\d\b/.test(s.webTitle));
    const story = fair[Math.floor(Math.random() * fair.length)];
    if (!story) throw new Error('No headline found. Try the next round.');
    return { year, story };
  }, String(round));

  const submit = () => {
    setScore((s) => s + Math.max(0, 100 - Math.abs(guess - data!.year) * 20));
    setAnswered(true);
  };
  const next = () => { setAnswered(false); setRound((r) => r + 1); };

  return (
    <main>
      <h2>Guess the year</h2>
      <p>Round {round}. Score {score}.</p>
      <Status data={data} error={error} />
      {data && (
        <>
          <blockquote>{data.story.webTitle}</blockquote>
          <label>Your guess: {guess}
            <input type="range" min="2006" max="2025" value={guess} disabled={answered} onChange={(e) => setGuess(Number(e.target.value))} />
          </label>
          {answered && (
            <p role="status">Published in {data.year}. <a href={data.story.webUrl} target="_blank" rel="noreferrer">Read the story</a></p>
          )}
        </>
      )}
      <div className="chips">
        {data && !answered && <button onClick={submit}>Check guess</button>}
        {(answered || error) && <button onClick={next}>Next round</button>}
      </div>
    </main>
  );
}
