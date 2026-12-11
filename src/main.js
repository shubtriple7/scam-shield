import './styles.css';
import { analyze } from './analysis.js';
import { guidance } from './guidance.js';
import { recognizeScreenshot } from './ocr.js';

const message = document.querySelector('#message');
const example = document.querySelector('#example');
const screenshot = document.querySelector('#screenshot');
const status = document.querySelector('#ocr-status');
const submit = document.querySelector('#submit');
const language = document.querySelector('#language');
const result = document.querySelector('#result');
let checked = null;

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function render() {
  if (!checked) return;
  const { text, hits } = checked;
  const copy = guidance[language.value];
  result.lang = language.value;
  const heading = node('h3', hits.length ? copy.found : copy.clear, hits.length ? 'warning' : 'neutral');
  const highlights = node('p', undefined, 'evidence');
  highlights.lang = 'en';
  let cursor = 0;
  for (const hit of hits) {
    if (hit.start < cursor) continue;
    highlights.append(text.slice(cursor, hit.start), node('mark', hit.evidence));
    cursor = hit.end;
  }
  highlights.append(text.slice(cursor));
  const list = node('ul', undefined, 'findings');
  for (const hit of hits) {
    const [title, tip] = copy[hit.id];
    const item = node('li');
    const quote = node('q', hit.evidence);
    quote.lang = 'en';
    item.append(node('strong', title), quote, node('p', tip));
    list.append(item);
  }
  result.replaceChildren(heading, highlights, list, node('p', copy.next, 'next'), node('p', copy.limit, 'subtle'));
}

function check() {
  const text = message.value.trim();
  if (!text) {
    message.setCustomValidity('Paste a message to check.');
    message.reportValidity();
    return;
  }
  checked = { text, hits: analyze(text) };
  render();
}

function clearResult() {
  if (!checked) return;
  checked = null;
  result.lang = 'en';
  result.replaceChildren(node('p', 'Check the edited message to see updated guidance.', 'empty'));
}

message.addEventListener('input', () => {
  message.setCustomValidity('');
  clearResult();
});
example.addEventListener('click', () => {
  message.setCustomValidity('');
  message.value = 'You are under digital arrest. Stay on this call. Pay ₹25,000 within 10 minutes.';
  status.textContent = '';
  clearResult();
  message.focus();
});
document.querySelector('#check').addEventListener('submit', event => {
  event.preventDefault();
  check();
});
language.addEventListener('change', render);

screenshot.addEventListener('change', async () => {
  const [file] = screenshot.files;
  if (!file) return;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
    status.textContent = 'Choose a PNG, JPEG, or WebP image under 8 MB.';
    screenshot.value = '';
    return;
  }
  screenshot.disabled = message.disabled = submit.disabled = example.disabled = true;
  status.textContent = 'Starting screenshot text extraction…';
  try {
    const text = await recognizeScreenshot(file, percent => { status.textContent = 'Reading screenshot… ' + percent + '%'; });
    if (text) {
      message.setCustomValidity('');
      message.value = text.slice(0, 10000);
      clearResult();
      status.textContent = 'Text extracted. Check it for mistakes, then select Check message.';
    } else {
      status.textContent = 'No text found. Try a clearer screenshot or paste the message.';
    }
  } catch {
    status.textContent = 'Could not read this screenshot. Try another image or paste the message.';
  } finally {
    screenshot.value = '';
    screenshot.disabled = message.disabled = submit.disabled = example.disabled = false;
  }
});
