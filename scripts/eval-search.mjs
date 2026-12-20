// Measures the search on questions a visitor could ask. Each one names the page (or pages) that holds the answer.
//   node scripts/eval-search.mjs        summary
//   node scripts/eval-search.mjs -v     also lists the misses
import { createRequire } from 'node:module';
const { search, count } = createRequire(import.meta.url)('../api/_rag/search.js');

const QUESTIONS = [
  // Her thinking, from the blog and strategy work
  ['Why does she say documentation is like an interface?', 'documentation-is-an-interface'],
  ['What are UX designers missing about docs?', 'documentation-is-an-interface'],
  ['What does she mean by progressive disclosure?', 'progressive-disclosure'],
  ['Is hiding content behind a click a good idea?', 'progressive-disclosure'],
  ['What happens when two sources give an AI agent conflicting answers?', 'federation-solved'],
  ['How should docs be written when a language model rewrites them for the reader?', 'the-docs-page-is-the-backend'],
  ['Is llms.txt enough to make documentation AI-ready?', 'the-docs-page-is-the-backend'],
  ['Why did she build DocCraft?', 'doccraft-ai-documentation'],
  ['Why aren’t documentation templates enough?', 'repodocs-ai-documentation'],
  ['What made her build DocForge?', ['no-tool-covers', 'Documentation-Center-Platform']],
  ['Why did she start writing a blog?', 'why-this-blog-exists'],
  ['How does she measure whether documentation is working?', 'metrics.html'],
  ['How does she define different kinds of readers?', 'audience-analysis'],
  ['What tone of voice does her style guide ask for?', 'voice-and-tone'],
  ['How do you run a documentation audit?', ['doc-audit-checklist', 'content-health-scorecard']],
  ['When should I write a how-to instead of a concept topic?', 'doc-types'],
  ['What is docs as code?', 'docs-as-code-portal'],
  // Her samples
  ['How do I refund a customer in VaultPay?', 'vaultpay-api-docs'],
  ['How are VaultPay webhook signatures checked?', 'vaultpay-api-docs'],
  ['What stops a payment being charged twice on retry?', ['vaultpay-api-docs', 'repodocs-ai/payments-example', 'caseforge-sdk-docs/error-handling', 'step-3']],
  ['What changed between version 1 and 2 of the CaseForge SDK?', ['caseforge-sdk-docs/migration', 'caseforge-sdk-docs/changelog']],
  ['How do I catch exceptions in the CaseForge Python client?', 'caseforge-sdk-docs/error-handling'],
  ['How do I retry a failed NexaFlow workflow?', 'nexaflow-sdk-docs/docs/error-handling'],
  ['What are the ACH return codes?', 'us-payments-hub/ach'],
  ['What is the difference between RTP and FedNow?', ['us-payments-hub/rtp', 'us-payments-hub/fednow']],
  ['What is a nostro account?', 'us-payments-hub/swift'],
  ['Who are the parties in a card payment?', 'us-payments-hub/card'],
  ['How many days do banks have to file a SAR?', ['module-sar', 'case-management', 'customer-risk']],
  ['What is smurfing?', 'module-aml'],
  ['What happens when a name matches the sanctions list?', ['module-ofac', 'customer-risk', 'us-payments-hub']],
  ['How does FraudShield cut down false alarms?', 'false-positives'],
  ['When should a fraud model be retrained?', 'retraining'],
  ['How is a risk score explained to a regulator?', 'audit-explainability'],
  ['Who does what during a CaseForge rollout?', 'caseforge-onboarding'],
  ['What do we check on go-live day?', ['go-live-checklist', 'implementation-guide', 'csm-playbook', 'step-5']],
  ['How do I set up single sign-on?', 'caseforge-onboarding'],
  ['How are trades handled across time zones?', 'multi-time-zone'],
  ['What is the difference between push and pull payments?', 'fintech-learning-academy'],
  ['How do I install RepoDocs AI?', 'repodocs-ai/docs'],
  ['Can RepoDocs export to Confluence or Notion?', 'export-integrations'],
  // Exact names and codes
  ['pacs.008 fields', 'us-payments-hub'],
  ['What is the R03 return code?', 'us-payments-hub/ach'],
  ['nf.runs.replay', 'nexaflow-sdk-docs'],
  ['SR 11-7', 'audit-explainability'],
  ['AWA GetNext', 'case-management'],
  ['fs-core.yaml', 'fraudshield-docs/configuration'],
  ['NACHA file structure', 'us-payments-hub/ach'],
  ['What is the LMT?', 'us-payments-hub/fednow'],
  ['Oracle Coherence', 'enterprise-investment-management-platform-docs'],
  ['FCRA or CFPB adverse action', 'audit-explainability']
];

const verbose = process.argv.includes('-v');
console.log(`${QUESTIONS.length} questions, ${count} passages`);
for (const mode of ['words', 'meaning', 'both']) {
  let first = 0, top5 = 0;
  const misses = [];
  for (const [question, expected] of QUESTIONS) {
    const rank = search(question, { mode }).findIndex(p => [expected].flat().some(part => p.url.includes(part)));
    if (rank === 0) first++;
    if (rank >= 0) top5++; else misses.push(question);
  }
  console.log(`${mode.padEnd(8)} right page first: ${first}/${QUESTIONS.length}   in the top five: ${top5}/${QUESTIONS.length}`);
  if (verbose) misses.forEach(q => console.log('    missed: ' + q));
}
