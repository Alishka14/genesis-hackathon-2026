import { z } from "zod";

// Zod v4 probes `new Function` for its JIT fast path. Under our CSP (no
// 'unsafe-eval') that probe is reported as a violation, so run jitless.
z.config({ jitless: true });
