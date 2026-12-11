// Fallback stretch-break window, used only if the toolbar popup can't be opened.
import { mountBreak } from './lib/breakflow.js';

mountBreak(document.getElementById('app'), { onClose: () => window.close() });
