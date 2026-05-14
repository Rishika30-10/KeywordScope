/* =============================================
   js/config.js — App Configuration & Keyword Database
   No API key required — 100% offline / rule-based
   ============================================= */

const CONFIG = {

  // ── Score Grades ──────────────────────────
  GRADES: [
    { min: 80, grade: 'Excellent', color: '#22c55e', verdict: 'Outstanding match! Your resume is well-optimised for this role.' },
    { min: 60, grade: 'Good',      color: '#4f8ef7', verdict: 'Good match. Adding a few more keywords will strengthen your application.' },
    { min: 40, grade: 'Fair',      color: '#f59e0b', verdict: 'Decent start, but important gaps exist. Focus on the critical missing keywords.' },
    { min: 0,  grade: 'Weak',      color: '#f43f5e', verdict: 'Your resume needs significant improvement to pass ATS screening for this role.' },
  ],

  // ── Keyword Categories ────────────────────
  CATEGORIES: {
    technical:     { label: 'Technical'       },
    tool:          { label: 'Tool / Platform' },
    'soft-skill':  { label: 'Soft Skill'      },
    certification: { label: 'Certification'   },
    role:          { label: 'Role / Title'    },
    other:         { label: 'Other'           },
  },

  // ── Loading Step Messages ─────────────────
  LOADING_STEPS: [
    'Tokenising job description...',
    'Extracting important keywords...',
    'Scanning your resume for matches...',
    'Calculating match score...',
  ],

  // ── Stop Words (ignored during extraction) ─
  STOP_WORDS: new Set([
    'a','an','the','and','or','but','in','on','at','to','for','of','with',
    'by','from','as','is','was','are','were','be','been','being','have',
    'has','had','do','does','did','will','would','could','should','may',
    'might','shall','can','need','dare','ought','used','able','this','that',
    'these','those','it','its','we','our','you','your','they','their',
    'he','she','his','her','i','me','my','us','who','which','what','when',
    'where','how','why','all','any','both','each','few','more','most',
    'other','some','such','no','not','only','own','same','than','too',
    'very','just','about','above','after','also','among','around','before',
    'between','during','including','into','like','through','under','while',
    'work','working','works','worked','experience','experienced','using',
    'use','uses','role','roles','team','teams','strong','good','great',
    'excellent','knowledge','understanding','ability','skills','skill',
    'looking','seeking','join','help','ensure','support','provide','make',
    'take','build','develop','create','manage','lead','drive','deliver',
    'responsible','responsibilities','requirements','required','preferred',
    'plus','bonus','opportunity','environment','company','business',
    'position','candidate','applicant','must','highly','well','across',
    'multiple','various','different','new','existing','current','future',
    'key','core','main','primary','essential','important','critical',
    'relevant','related','including','etc','per','via','within','without',
  ]),

  // ── Known Tech Keywords Dictionary ────────
  TECH_TERMS: new Set([
    'javascript','typescript','python','java','c++','c#','ruby','go','rust',
    'swift','kotlin','php','scala','r','matlab','perl','bash','shell',
    'html','css','sql','nosql','graphql','xml','json','yaml','sass','scss',
    'react','reactjs','angular','angularjs','vue','vuejs','svelte','nextjs',
    'nuxtjs','express','nodejs','node.js','django','flask','fastapi','spring','rails',
    'laravel','dotnet','.net','asp.net','jquery','bootstrap','tailwind',
    'redux','mobx','webpack','vite','babel','jest','mocha','cypress',
    'selenium','tensorflow','pytorch','keras','sklearn','pandas','numpy',
    'matplotlib','scipy','opencv','huggingface',
    'mysql','postgresql','postgres','mongodb','redis','elasticsearch',
    'cassandra','dynamodb','firebase','sqlite','oracle','mssql','neo4j',
    'supabase','planetscale','cockroachdb',
    'aws','azure','gcp','docker','kubernetes','k8s','terraform','ansible',
    'jenkins','gitlab','github','circleci','travis','heroku','vercel',
    'netlify','linux','unix','nginx','apache','kafka','rabbitmq','celery',
    'git','jira','confluence','slack','figma','postman','insomnia',
    'vscode','intellij','xcode','excel','tableau','powerbi','looker',
    'grafana','prometheus','datadog','sentry',
    'rest','restful','api','apis','microservices','serverless','ci/cd',
    'devops','mlops','agile','scrum','kanban','tdd','bdd','oop','mvc',
    'solid','algorithms','data structures','machine learning',
    'deep learning','nlp','computer vision','data science','data engineering',
    'etl','cloud computing','distributed systems','system design',
    'authentication','oauth','jwt','encryption','cybersecurity',
    'blockchain','web3','responsive design','accessibility','seo',
  ]),

  SOFT_SKILL_TERMS: new Set([
    'communication','leadership','teamwork','collaboration','problem-solving',
    'problem solving','analytical','critical thinking','creativity','innovation',
    'adaptability','flexibility','time management','organization','attention to detail',
    'multitasking','interpersonal','presentation','negotiation','mentoring',
    'coaching','decision making','strategic thinking','conflict resolution',
    'emotional intelligence','self-motivated','proactive','initiative',
    'accountability','ownership','empathy','customer focus','stakeholder management',
  ]),

  CERT_TERMS: new Set([
    'aws certified','azure certified','gcp certified','pmp','scrum master',
    'csm','cpa','cfa','cissp','ceh','comptia','ccna','ccnp','itil',
    'six sigma','prince2','togaf','safe','psm','google certified',
    'tensorflow certified','databricks','snowflake','salesforce certified',
  ]),

  ROLE_TERMS: new Set([
    'engineer','developer','architect','analyst','designer','manager',
    'director','lead','senior','junior','principal','staff','vp',
    'product manager','project manager','scrum master',
    'devops engineer','data scientist','data engineer','ml engineer',
    'frontend','backend','fullstack','full stack','full-stack',
    'mobile developer','ios developer','android developer','qa engineer',
    'test engineer','security engineer','cloud engineer','site reliability',
    'sre','ux designer','ui designer','ux/ui','business analyst',
  ]),
};
