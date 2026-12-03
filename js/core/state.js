/**
 * Shared state: the current data (S), the list of users, and small on-screen state
 * (which histories are open, which card is being edited).
 */

// S = the current user's data (expenses, payments, cards, categories, loan types).
let S={expenses:[],payments:[]},col=null,timer=null,pend=null,V="dash",USERS=[{id:"main",name:"Main"}],AU="main",DU=null;

// Which loan / credit card histories are open.
const HO=new Set(),HC=new Set();

// Name of the card being edited (null when adding a new card).
let EC=null;

// True once the saved appearance settings are loaded (set in main.js); until then the theme button does not touch them
let SETTINGS_READY = false;

// The date picked in the calendar ("YYYY-MM-DD"), or null = show all transactions
let DSEL = null;

// True once GitHub sync has started (set in js/sync/sync-engine.js); until then saving does not touch sync
let SYNC_READY = false;
