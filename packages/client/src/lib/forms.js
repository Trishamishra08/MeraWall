import { useState } from 'react';
import { api } from './api.js';
import { fieldErrors } from '@merawall/shared';

export const send = (path, body = {}, method = 'POST') => api(`~${path}`, { method, body });

/** Runs one request at a time and keeps its progress and error. Resolves to the answer, or null when refused. */
export function useAction() {
  const [state, setState] = useState({ busy: false, error: '', fields: {} });
  async function run(task) {
    setState({ busy: true, error: '', fields: {} });
    try {
      const answer = await task();
      setState({ busy: false, error: '', fields: {} });
      return answer ?? true;
    } catch (err) {
      setState({ busy: false, error: err.message, fields: err.fields ?? {} });
      return null;
    }
  }
  return { ...state, run };
}

/** Form values checked with the shared schema first, then sent. `submit(send)` returns a form handler. */
export function useForm(initial, schema) {
  const [values, setValues] = useState(initial);
  const [found, setFound] = useState({});
  const action = useAction();
  const errors = { ...action.fields, ...found };
  const set = (patch) => { setValues((v) => ({ ...v, ...patch })); setFound((f) => Object.fromEntries(Object.entries(f).filter(([k]) => !(k in patch)))); };
  return {
    values, set, errors, busy: action.busy, error: action.error,
    bind: (key) => ({ value: values[key], error: errors[key], onChange: (e) => set({ [key]: e.target.value }) }),
    choose: (key) => ({ name: key, value: values[key], error: errors[key], onChange: (value) => set({ [key]: value }) }),
    submit: (task) => async (e) => {
      e.preventDefault();
      const checked = schema ? schema.safeParse(values) : { success: true, data: values };
      setFound(checked.success ? {} : fieldErrors(checked.error));
      if (checked.success) await action.run(() => task(checked.data));
    },
  };
}
