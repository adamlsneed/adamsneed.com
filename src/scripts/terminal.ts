const modal = document.querySelector<HTMLDialogElement>('#terminal')!;
const launch = document.querySelector<HTMLButtonElement>('#ask')!;
const input = modal.querySelector('input')!;
const form = modal.querySelector('form')!;
const log = modal.querySelector<HTMLElement>('.thread')!;
const sid = globalThis.crypto?.randomUUID?.();
const history: { role: string; content: string }[] = [];
const commands: Record<string, [string, string?, string?]> = {
  '/resume': [
    'Adam leads a privileged access management team at McDonald’s. His background includes Linux administration, MSP consulting and enterprise identity security.',
    'Full résumé & PDF',
    '/resume/',
  ],
  '/experience': [
    'Adam leads an IAM/PAM team at McDonald’s. Previously he designed PAM solutions at Netwrix and led operations at GCS Technologies.',
    'Career timeline',
    '/resume/',
  ],
  '/skills': [
    'PAM, identity governance, credential rotation, PowerShell, Python, cloud IAM, AI agent orchestration and policy enforcement.',
    'See the work behind these skills',
    '/work/',
  ],
  '/work': ['Browse career case studies, public code and write-ups of private projects.', 'Open project directory', '/work/'],
  '/about': [
    'Austin-based security leader, Unix administrator by training and LSU Law graduate.',
    'Read Adam’s story',
    '/about/',
  ],
  '/contact': ['Email Adam at adam@adamsneed.com.', 'Contact details', '/contact/'],
  '/arcade': ['See the terminal and browser projects.', 'Open arcade', '/arcade/'],
  '/game': ['Play the browser game with a keyboard or touch controls.', 'Play now', '/game/'],
  '/clear': ['Clear this conversation from the screen.'],
  '/help': ['Show commands.'],
};
const keys = Object.keys(commands);
modal.querySelector('datalist')!.replaceChildren(...keys.map((c) => new Option(c, c)));
function line(text: string, kind = '', link?: string, url?: string) {
  const p = document.createElement('p');
  p.className = kind;
  p.textContent = text;
  if (link && url) {
    const a = document.createElement('a');
    a.href = url;
    a.textContent = link;
    p.append(' ', a);
  }
  log.append(p);
  log.scrollTop = log.scrollHeight;
  return p;
}
let pending: AbortController | undefined;
function reset() {
  pending?.abort();
  pending = undefined;
  history.length = 0;
  log.replaceChildren();
  line('Screen cleared. Type /help for commands.');
  form.querySelector('button')!.disabled = false;
}
async function submit(raw: string) {
  const value = raw.trim();
  if (!value) return;
  if (value === '/clear') {
    input.value = '';
    reset();
    input.focus();
    return;
  }
  if (pending && !value.startsWith('/')) return;
  input.value = '';
  input.focus();
  line('› ' + value, 'user');
  if (value.startsWith('/')) {
    const entry = commands[value.toLowerCase()];
    if (!entry) {
      line('Unknown command. Try /help.');
      return;
    }
    if (value === '/help') line(keys.join('  '));
    else line(entry[0], '', entry[1], entry[2]);
    void fetch('/api/event/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event_type: 'slash_command',
        event_data: value,
        page: '/',
        session_id: sid,
      }),
    }).catch(() => {});
    return;
  }
  const ctrl = new AbortController();
  pending = ctrl;
  form.querySelector('button')!.disabled = true;
  const question = { role: 'user', content: value };
  const notice = line('Thinking…', 'notice');
  const timer = setTimeout(() => ctrl.abort(), 35000);
  try {
    const response = await fetch('/api/chat/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ctrl.signal,
      body: JSON.stringify({ messages: [...history.slice(-8), question], session_id: sid }),
    });
    if (response.status === 429) throw Error('limit');
    if (!response.ok) throw Error('service');
    const data = await response.json();
    if (typeof data?.response !== 'string' || !data.response.trim()) throw Error('empty');
    if (pending !== ctrl) return;
    notice.remove();
    line(data.response);
    history.push(question, { role: 'assistant', content: data.response });
    if (history.length > 10) history.splice(0, 2);
  } catch (err) {
    if (pending !== ctrl) return;
    notice.remove();
    line(
      (err instanceof Error && err.message === 'limit'
        ? 'Hourly question limit reached.'
        : ctrl.signal.aborted
          ? 'The request timed out.'
          : 'AI is unavailable right now.') + ' Local commands still work.',
      'notice',
      'Read the résumé',
      '/resume/',
    );
    if (!input.value) input.value = value;
  } finally {
    clearTimeout(timer);
    if (pending === ctrl) {
      pending = undefined;
      form.querySelector('button')!.disabled = false;
    }
  }
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  void submit(input.value);
});
modal
  .querySelectorAll<HTMLButtonElement>('[data-cmd]')
  .forEach((b) => b.addEventListener('click', () => void submit(b.dataset.cmd!)));
input.addEventListener('keydown', (e) => {
  if (e.key === 'Tab' && !e.shiftKey && input.value.startsWith('/')) {
    const hits = keys.filter((k) => k.startsWith(input.value));
    if (hits.length === 1 && hits[0] !== input.value) {
      input.value = hits[0];
      e.preventDefault();
    }
  }
});
launch.hidden = false;
launch.addEventListener('click', () => {
  modal.showModal();
  input.focus();
});
modal.querySelector('#close')!.addEventListener('click', () => modal.close());
document.addEventListener('keydown', (e) => {
  if (!modal.open && !e.metaKey && !e.ctrlKey && !e.altKey && e.key === '/') {
    e.preventDefault();
    launch.click();
    input.value = '/';
  }
});
export {};
