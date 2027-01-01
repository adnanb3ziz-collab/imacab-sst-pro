/* Page Chef : la seule action possible est de verrouiller. */
'use strict';
const Act = { async verrou() { if (Base.demo) return dire('Aperçu : chez le chef, ce bouton verrouille la page.', 'info'); if (Base.jeton) await Api.appel({ a: 'logout', s: Base.jeton }, 5000); await Coffre.vider(); location.reload(); } };
