/**
 * Helpers about expenses: totals, whether an entry is a card payment, and its label.
 */

// Add up amounts. isPay: true for credit card payments.
const sum=a=>a.reduce((s,e)=>s+(+e.amount||0),0),isPay=e=>e.cat==="Credit Card";

// Short name shown for an entry.
const label=e=>isPay(e)?"Card payment":e.loan&&e.loan.type?e.loan.type:(e.cat==="Utilities"&&e.util?e.util:e.cat);
