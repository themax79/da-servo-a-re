// VOLTI: il viso, l'eta' e la corporatura di ogni personaggio (nel 1685 il Re ha 47 anni, Le Notre 72, la Delfina 25).
// eta 0-1 rughe e palpebre; pieno/scavato le guance; naso, nasoL (largo), gobba, punta (giu' +, all'insu' -); ciglio e arco le sopracciglia;
// ispido la barba rasata male; rosso le guance; cipiglio la ruga fra gli occhi. testa: proporzioni del capo; stazza: corporatura.
const VOLTI = {
  bontemps: { viso: { eta: 0.7, pieno: 0.5, naso: 1.1, nasoL: 1.15, punta: 0.4, largo: 1.04, mascella: 1.06, ciglio: 1.1, occhi: 1.25, labbra: 0.7 }, stazza: 1.08 },
  re: { viso: { eta: 0.42, pieno: 0.15, naso: 1.28, nasoL: 1.02, gobba: 0.9, punta: 0.5, largo: 1, mascella: 1, mento: 1.1, labbra: 1, ciglio: 1.05, arco: 1.2 }, stazza: 1.03 },
  maintenon: { viso: { eta: 0.45, pieno: 0.35, naso: 0.9, nasoL: 0.86, mascella: 0.88, labbra: 0.82, sorriso: 0, ciglio: 0.9, arco: 0.8, occhi: 1.36 } },
  delfina: { viso: { eta: 0, pieno: 0.25, naso: 0.92, nasoL: 0.9, largo: 0.97, mascella: 0.83, mento: 0.7, labbra: 0.95, occhi: 1.46 } },
  monsieur: { viso: { eta: 0.3, pieno: 0.45, naso: 1.15, nasoL: 0.95, gobba: 0.7, largo: 1, mascella: 0.98, labbra: 1.05, ciglio: 0.8, arco: 1.4, occhi: 1.36 }, stazza: 1.03 },
  liselotte: { viso: { eta: 0.15, pieno: 1, rosso: 0.4, naso: 0.8, nasoL: 0.95, largo: 1.04, mascella: 0.89, labbra: 0.85, sorriso: 1.1, occhi: 1.34 }, stazza: 1.15 },
  lully: { viso: { eta: 0.55, scavato: 0.5, naso: 1.15, nasoL: 1.15, gobba: 0.3, mascella: 1.05, ciglio: 1.4, ispido: 0.42, sorriso: 0.9, labbra: 1 }, pelle: 0xcf9672 },
  lebrun: { viso: { eta: 0.8, pieno: 0.3, naso: 1.15, nasoL: 1.1, punta: 0.5, ciglio: 1.2, occhi: 1.22 } },
  mansart: { viso: { eta: 0.25, scavato: 0.2, naso: 1.05, gobba: 0.5, largo: 0.98, mascella: 1.08, mento: 1.2, ciglio: 0.95, sorriso: 0.6 }, testa: [0.98, 1.03, 1] },
  lenotre: { viso: { eta: 1, scavato: 0.45, naso: 1.15, nasoL: 1.1, punta: 0.7, ciglio: 1.15, sorriso: 1.1, occhi: 1.24, labbra: 0.62 } },
  gaspard: { viso: { eta: 0.35, pieno: 1, rosso: 1, naso: 1.1, nasoL: 1.35, punta: -0.3, largo: 1.07, mascella: 1.12, ciglio: 1.25, occhi: 1.24 }, testa: [1.05, 1, 1.03], stazza: 1.22 },
  margot: { viso: { eta: 0.25, pieno: 0.85, rosso: 0.7, naso: 0.75, nasoL: 0.95, largo: 1.02, mascella: 0.89, labbra: 0.95, sorriso: 1.1, occhi: 1.42 }, stazza: 1.12 },
  etienne: { viso: { eta: 0.05, pieno: -0.2, scavato: 0.1, naso: 0.95, nasoL: 0.95, mascella: 1.06, ispido: 0.4, ciglio: 1.1, sorriso: 0.7, occhi: 1.36 }, pelle: 0xcf9670 },
  guardia: { viso: { eta: 0.2, rosso: 0.4, naso: 1, nasoL: 1.2, largo: 1.05, mascella: 1.2, mento: 1.4, ciglio: 0.9, occhi: 1.24 }, stazza: 1.1 },
  guardia2: { viso: { eta: 0, scavato: 0.35, naso: 1.1, nasoL: 0.9, gobba: 0.6, largo: 0.97, mascella: 1, ciglio: 1.15, occhi: 1.34 } },
  isabelle: { viso: { eta: 0, pieno: 0.3, naso: 0.64, nasoL: 0.76, punta: -0.5, largo: 0.97, mascella: 0.82, labbra: 1.05, sorriso: 0.8, arco: 1.1, occhi: 1.5 } },
  valcourt: { viso: { eta: 0.05, scavato: 0.25, naso: 1.02, nasoL: 0.9, gobba: 0.2, mascella: 1.1, mento: 1.3, ciglio: 1, sorriso: 0.9, occhi: 1.36 } },
  marchese: { viso: { eta: 0.4, scavato: 1, naso: 1.25, nasoL: 0.88, gobba: 1, largo: 0.95, mascella: 0.93, mento: 1.3, ciglio: 1.2, arco: 1.7, occhi: 1.2, labbra: 0.6, sorriso: -0.5, cipiglio: 1 }, testa: [0.95, 1.04, 1], stazza: 0.96 },
  montespan: { viso: { eta: 0.32, pieno: 0.55, naso: 0.8, nasoL: 0.8, gobba: 0.15, largo: 0.98, mascella: 0.84, mento: 0.9, labbra: 1.08, sorriso: 0.75, ciglio: 0.95, arco: 1.5, occhi: 1.48 }, stazza: 1.05 },
  colette: { viso: { eta: 0.75, scavato: 0.5, naso: 0.95, nasoL: 0.85, mascella: 0.88, labbra: 0.62, sorriso: -0.2, arco: 0.8, occhi: 1.28, cipiglio: 0.7 }, stazza: 0.97 },
  basile: { viso: { eta: 0, pieno: 0.6, rosso: 0.5, naso: 0.9, nasoL: 1.3, punta: -0.6, largo: 1.04, mascella: 1, mento: 0.5, ciglio: 0.8, sorriso: 1.2, occhi: 1.45, ispido: 0.06, lentiggini: 1 }, stazza: 1.06 },
  toinette: { viso: { eta: 0.5, pieno: 0.5, rosso: 0.6, naso: 0.9, nasoL: 1, largo: 1.02, mascella: 0.89, ciglio: 1.2, occhi: 1.3 }, stazza: 1.1 },
  anselme: { viso: { eta: 0.85, pieno: 0.2, rosso: 0.5, naso: 1.2, nasoL: 1.3, punta: 0.5, ciglio: 1.5, ispido: 0.35, sorriso: 0.6, occhi: 1.22 }, stempiato: true, stazza: 1.08 },
  odette: { viso: { eta: 0.3, pieno: 0.2, naso: 0.92, nasoL: 0.9, gobba: 0.3, mascella: 0.89, labbra: 1, ciglio: 1.2, arco: 1.4, occhi: 1.36 }, stazza: 1.04 },
  grimaud: { viso: { eta: 0.4, scavato: 0.6, naso: 1.25, nasoL: 1.25, gobba: 1, largo: 1.03, mascella: 1.2, mento: 1.3, ciglio: 1.6, arco: 0.5, ispido: 0.6, occhi: 1.2, labbra: 0.62, sorriso: -0.4, cipiglio: 1 }, pelle: 0xc48c68, stazza: 1.06 },
  curato: { viso: { eta: 0.8, pieno: 0.6, rosso: 0.5, naso: 1, nasoL: 1.15, ciglio: 1.1, sorriso: 1, occhi: 1.26 }, stempiato: true, stazza: 1.08 },
  pierrot: { viso: { eta: 0, pieno: 0.75, rosso: 0.45, naso: 0.36, nasoL: 0.8, punta: -0.8, largo: 1.02, mascella: 0.84, mento: 0.2, sopra: 0, guance: 1.2, labbra: 0.72, sorriso: 0.9, ciglio: 0.45, arco: 1.2, occhi: 1.72, ox: 0.0318, ispido: 0, lentiggini: 1 }, testa: [1.09, 0.9, 1.04] },
  jeanne: { viso: { eta: 0, pieno: 0.1, rosso: 0.3, naso: 0.74, nasoL: 0.82, punta: -0.4, mascella: 0.84, labbra: 0.88, ciglio: 1.1, sorriso: 0.9, occhi: 1.46, lentiggini: 1 } }
};
for (const k in VOLTI) if (PERSONE[k]) Object.assign(PERSONE[k].asp, VOLTI[k]);
