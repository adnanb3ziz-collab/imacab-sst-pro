/* IMACAB SST PRO — référentiels, règles métier et formulaires officiels. Aucune donnée ni mot de passe ici. */
const Moteur=(()=>{'use strict';
let db={ecarts:[],enquetes:[],organes:[],palans:[],tournees:[],permis:[],plansPrev:[],rapports:[],rapportsFo04:[],soinsInternes:[]};
let TODAY=new Date().toISOString().slice(0,10);
let S={animateur:'Animateur SST',respSst:'Responsable SST',agents:[]};
let bilanState={per:'month',pub:'direction',lang:'fr',fmt:'pptx',secs:new Set(['synth','ecarts','tournees','organes','palans','objectifs','attention'])};
let _dl=()=>{};const triggerDownload=(b,n)=>_dl(b,n);const showToast=()=>{};
const logoSrc=()=>typeof OFFICIAL_MEDIA_B64!=='undefined'&&OFFICIAL_MEDIA_B64.logo?'data:image/png;base64,'+OFFICIAL_MEDIA_B64.logo:'';
function getAgentTechniqueForMachine(machine){const m=normMach(machine);if(!m)return'Agent Technique';for(const a of S.agents||[]){if((a.machines||[]).some(x=>normMach(x)===m))return a.nom}return'Agent Technique'}
function formatCanalTech(m){const a=getAgentTechniqueForMachine(m);return a!=='Agent Technique'?'Agent Technique ('+a+')':a}
const ZONES_TOURNEE = [
    {
      id: "ARMURE", name: "Armure", code: "PS-01/FC-45 v05", obj: 90,
      machines: ["Armeuse 1", "Armeuse 2", "Armeuse 3", "Armeuse 4", "Armeuse 5", "Rubaneuse WTM"],
      criteria: [
        { id: "epi1", cat: "EPI", label: "L'opérateur dispose-t-il de ses EPI ?", max: 3, arretNA: true },
        { id: "epi2", cat: "EPI", label: "Les EPI sont-ils convenables à l'activité ?", max: 3, arretNA: true },
        { id: "m1", cat: "Machine / Matériels", label: "Les parties tournantes de la machine sont-elles protégées ?", max: 4 },
        { id: "m2", cat: "Machine / Matériels", label: "Les armoires électriques sont-elles bien fermées et bien nettoyées ?", max: 4 },
        { id: "m3", cat: "Machine / Matériels", label: "Les organes de sécurité sont-ils en bon état ?", max: 4 },
        { id: "m4", cat: "Machine / Matériels", label: "Les portes de la machine sont-elles en bon état et bien fermées ?", max: 2 },
        { id: "m5", cat: "Machine / Matériels", label: "L'opérateur dispose-t-il d'un outillage convenable aux activités ?", max: 3, arretNA: true },
        { id: "m6", cat: "Machine / Matériels", label: "Existe-t-il des fuites d'huile au niveau de la machine ?", max: 3, naOn: ["Rubaneuse WTM"] },
        { id: "m7", cat: "Machine / Matériels", label: "Le palan et ses accessoires sont-ils en bon état ?", max: 3, naOn: ["Rubaneuse WTM"] },
        { id: "m8", cat: "Machine / Matériels", label: "Le SPARCK-TERSTER est-il relié à la mise à la terre et en bon état ?", max: 2, naOn: ["Rubaneuse WTM"] },
        { id: "a1", cat: "L'aire de travail", label: "Les zones de travail et de stockage sont-elles bien aménagées ?", max: 3 },
        { id: "a2", cat: "L'aire de travail", label: "Les bacs à déchets et la poubelle sont-ils en place ?", max: 2 },
        { id: "a3", cat: "L'aire de travail", label: "Les parois de la machine sont-elles propres et bien nettoyées ?", max: 3 },
        { id: "a4", cat: "L'aire de travail", label: "Les voies de déplacement sont-elles aménagées ?", max: 2 },
        { id: "a5", cat: "L'aire de travail", label: "Le traçage du sol est-il bien clair ?", max: 2 },
        { id: "a6", cat: "L'aire de travail", label: "L'éclairage est-il suffisant ?", max: 2 },
        { id: "a7", cat: "L'aire de travail", label: "Absence des traces d'huile à côté de la machine", max: 3, naOn: ["Rubaneuse WTM"] },
        { id: "a8", cat: "L'aire de travail", label: "La zone de stockage des solvants est-elle bien rangée et propre ?", max: 2, naOn: ["Rubaneuse WTM"] },
        { id: "inc", cat: "Incendie", label: "Les matériels de lutte contre l'incendie sont-ils adaptés, suffisants, vérifiés, accessibles et en place ?", max: 4 },
        { id: "f1", cat: "Formation", label: "L'opérateur a-t-il suivi une formation du module commun (sécurité) ?", max: 1, arretNA: true },
        { id: "f2", cat: "Formation", label: "L'opérateur est-il formé sur la machine ?", max: 1, arretNA: true }
      ]
    },
    {
      id: "ASSEMBLAGE", name: "Assemblage", code: "PS-01/FC-46 v05", obj: 90,
      machines: ["RL 1600", "DRUM 1", "DRUM 2"],
      criteria: [
        { id: "epi1", cat: "EPI", label: "L'opérateur dispose-t-il de ses EPI ?", max: 3, arretNA: true },
        { id: "epi2", cat: "EPI", label: "Les EPI sont-ils convenables à l'activité ?", max: 3, arretNA: true },
        { id: "m1", cat: "Machine / Matériels", label: "Les parties tournantes de la machine sont-elles protégées ?", max: 4 },
        { id: "m2", cat: "Machine / Matériels", label: "Les armoires électriques sont-elles bien fermées et bien nettoyées ?", max: 4 },
        { id: "m3", cat: "Machine / Matériels", label: "Les organes de sécurité sont-ils en bon état ?", max: 4 },
        { id: "m4", cat: "Machine / Matériels", label: "Les SPARCK-TERSTER sont-ils reliés à la mise à la terre ?", max: 3 },
        { id: "m5", cat: "Machine / Matériels", label: "Les portes de la machine sont-elles en bon état et bien fermées ?", max: 3 },
        { id: "m6", cat: "Machine / Matériels", label: "L'opérateur dispose-t-il d'un outillage convenable aux activités ?", max: 3, arretNA: true },
        { id: "m7", cat: "Machine / Matériels", label: "Le palan et ses accessoires sont-ils en bon état ?", max: 3 },
        { id: "m8", cat: "Machine / Matériels", label: "Présence des bobines sur l'ensemble des berceaux", max: 1, naOn: ["DRUM 1", "DRUM 2"] },
        { id: "a1", cat: "L'aire de travail", label: "Les zones de travail et de stockage sont-elles bien aménagées ?", max: 3 },
        { id: "a2", cat: "L'aire de travail", label: "Les bacs à déchets et la poubelle sont-ils en place ?", max: 2 },
        { id: "a3", cat: "L'aire de travail", label: "Les parois de la machine sont-elles propres et bien nettoyées ?", max: 3 },
        { id: "a4", cat: "L'aire de travail", label: "Les voies de déplacement sont-elles aménagées ?", max: 2 },
        { id: "a5", cat: "L'aire de travail", label: "Le traçage du sol est-il bien clair ?", max: 2 },
        { id: "a6", cat: "L'aire de travail", label: "L'éclairage est-il suffisant ?", max: 2 },
        { id: "a7", cat: "L'aire de travail", label: "Absence des traces d'huile à côté de la machine", max: 3 },
        { id: "inc", cat: "Incendie", label: "Les matériels de lutte contre l'incendie sont-ils adaptés, suffisants, vérifiés, accessibles et en place ?", max: 4 },
        { id: "f1", cat: "Formation", label: "L'opérateur a-t-il suivi une formation du module commun (sécurité) ?", max: 1, arretNA: true },
        { id: "f2", cat: "Formation", label: "L'opérateur est-il formé sur la machine ?", max: 1, arretNA: true }
      ]
    },
    {
      id: "DEVIDAGE", name: "Dévidage", code: "PS-01/FC-113 v02", obj: 90,
      machines: ["NICOLLITI 1", "NICOLLITI 2", "NICOLLITI 3", "NICOLLITI 4", "NEXTROM"],
      criteria: [
        { id: "epi1", cat: "EPI", label: "L'opérateur dispose-t-il de ses EPI ?", max: 3, arretNA: true },
        { id: "epi2", cat: "EPI", label: "Les EPI sont-ils convenable à l'activité ?", max: 3, arretNA: true },
        { id: "m1", cat: "Machine / Matériels", label: "Les parties tournantes de la machine sont-elles protégées ?", max: 4 },
        { id: "m2", cat: "Machine / Matériels", label: "Les armoires électriques sont-elles bien fermées et bien nettoyées ?", max: 4 },
        { id: "m3", cat: "Machine / Matériels", label: "Les organes de sécurité sont-ils en bon état ?", max: 4 },
        { id: "m4", cat: "Machine / Matériels", label: "Les SPARCK-TERSTER sont-ils reliés à la mise à la terre ?", max: 3 },
        { id: "m5", cat: "Machine / Matériels", label: "Les portes de la machine sont-elles en bon état et bien fermées ?", max: 3 },
        { id: "m6", cat: "Machine / Matériels", label: "L'opérateur dispose-t-il d'un outillage convenable aux activités ?", max: 3, arretNA: true },
        { id: "m7", cat: "Machine / Matériels", label: "Le palan et ses accessoires sont-ils en bon état ?", max: 3 },
        { id: "a1", cat: "L'aire de travail", label: "Les zones de travail et de stockage sont-elles bien aménagées ?", max: 3 },
        { id: "a2", cat: "L'aire de travail", label: "Les bacs à déchets et la poubelle sont-ils en place ?", max: 2 },
        { id: "a3", cat: "L'aire de travail", label: "Les parois de la machine sont-elles propres et bien nettoyées ?", max: 3 },
        { id: "a4", cat: "L'aire de travail", label: "Les voies de déplacement sont-elles aménagées ?", max: 2 },
        { id: "a5", cat: "L'aire de travail", label: "Le traçage du sol est-il bien clair ?", max: 2 },
        { id: "a6", cat: "L'aire de travail", label: "L'éclairage est-il suffisant ?", max: 2 },
        { id: "a7", cat: "L'aire de travail", label: "Absence des traces d'huile à côté de la machine", max: 3 },
        { id: "a8", cat: "L'aire de travail", label: "La zone de stockage des solvants est-elle bien rangée et propre ?", max: 2 },
        { id: "inc", cat: "Incendie", label: "Les matériels de lutte contre l'incendie sont-ils adaptés, suffisants, vérifiés, accessibles et en place ?", max: 4 },
        { id: "f1", cat: "Formation", label: "L'opérateur a-t-il suivi une formation du module commun (sécurité) ?", max: 1, arretNA: true },
        { id: "f2", cat: "Formation", label: "L'opérateur est-il formé sur la machine ?", max: 1, arretNA: true }
      ]
    },
    {
      id: "ISOLATION", name: "Isolation", code: "PS-01/FC-49 v05", obj: 90,
      machines: ["MONOSIL 1", "MONOSIL 2", "TRO 1"],
      criteria: [
        { id: "epi1", cat: "EPI", label: "L'opérateur dispose-t-il de ses EPI ?", max: 3, arretNA: true },
        { id: "epi2", cat: "EPI", label: "Les EPI sont-ils convenables à l'activité ?", max: 3, arretNA: true },
        { id: "m1", cat: "Machine / Matériels", label: "Les parties tournantes de la machine sont-elles protégées ?", max: 4 },
        { id: "m2", cat: "Machine / Matériels", label: "Les armoires électriques sont-elles bien fermées et bien nettoyées ?", max: 4 },
        { id: "m3", cat: "Machine / Matériels", label: "Les organes de sécurité sont-ils en bon état ?", max: 4 },
        { id: "m4", cat: "Machine / Matériels", label: "Les câbles d'alimentation électrique et les prises de courant sont-ils en bon état ?", max: 3 },
        { id: "m5", cat: "Machine / Matériels", label: "L'opérateur dispose-t-il d'un outillage convenable aux activités ?", max: 3, arretNA: true },
        { id: "m6", cat: "Machine / Matériels", label: "Existe-il des fuites d'huile au niveau de la machine ?", max: 3 },
        { id: "m7", cat: "Machine / Matériels", label: "Le SPARCK-TERSTER est-il relié à la mise à la terre et en bon état ?", max: 2 },
        { id: "m8", cat: "Machine / Matériels", label: "Le palan et ses accessoires sont-ils en bon état ?", max: 3 },
        { id: "m9", cat: "Machine / Matériels", label: "Absence de fuites de silane au niveau de la pompe de distribution (zone fût de SILANE)", max: 1 },
        { id: "m10", cat: "Machine / Matériels", label: "La zone du fût bien propre et aménagée", max: 1 },
        { id: "a1", cat: "L'aire de travail", label: "Les zones de travail et de stockage sont-elles bien aménagées ?", max: 3 },
        { id: "a2", cat: "L'aire de travail", label: "Les bacs à déchets et la poubelle sont-ils en place ?", max: 2 },
        { id: "a3", cat: "L'aire de travail", label: "Les parois de la machine sont-elles propres et bien nettoyées ?", max: 3 },
        { id: "a4", cat: "L'aire de travail", label: "Les voies de déplacement sont-elles aménagées ?", max: 2 },
        { id: "a5", cat: "L'aire de travail", label: "Le traçage de sol est-il clair ?", max: 2 },
        { id: "a6", cat: "L'aire de travail", label: "L'éclairage est-il suffisant ?", max: 2 },
        { id: "a7", cat: "L'aire de travail", label: "Absence des traces d'huile à côté de la machine", max: 3 },
        { id: "a8", cat: "L'aire de travail", label: "Absence de fuite d'eau au niveau du bac de refroidissement", max: 1 },
        { id: "a9", cat: "L'aire de travail", label: "Absence des fuites de silane au niveau de la machine", max: 3 },
        { id: "inc", cat: "Incendie & Gaz", label: "Les matériels de lutte contre l'incendie sont-ils adaptés, suffisants, vérifiés, accessibles et en place ?", max: 4 },
        { id: "gaz", cat: "Incendie & Gaz", label: "Les accessoires de la bouteille de gaz et les branchements sont-ils en bon état ?", max: 1 },
        { id: "f1", cat: "Formation", label: "L'opérateur a-t-il suivi une formation du module commun (sécurité) ?", max: 1, arretNA: true },
        { id: "f2", cat: "Formation", label: "L'opérateur est-il formé sur la machine ?", max: 1, arretNA: true }
      ]
    },
    {
      id: "GAINAGE", name: "Gainage", code: "PS-01/FC-48 v03", obj: 90,
      machines: ["Gaineuse 1", "Gaineuse 2", "Gaineuse 3"],
      criteria: [
        { id: "epi1", cat: "EPI", label: "L'opérateur dispose-t-il de ses EPI ?", max: 3, arretNA: true },
        { id: "epi2", cat: "EPI", label: "Les EPI sont-ils convenables à l'activité ?", max: 3, arretNA: true },
        { id: "m1", cat: "Machine / Matériels", label: "Les parties tournantes de la machine sont-elles protégées ?", max: 4 },
        { id: "m2", cat: "Machine / Matériels", label: "Les armoires électriques sont-elles bien fermées et bien nettoyées ?", max: 4 },
        { id: "m3", cat: "Machine / Matériels", label: "Les organes de sécurité sont-ils en bon état ?", max: 4 },
        { id: "m4", cat: "Machine / Matériels", label: "Les câbles d'alimentation électrique et les prises de courant sont-ils en bon état ?", max: 3 },
        { id: "m5", cat: "Machine / Matériels", label: "L'opérateur dispose-t-il d'un outillage convenable aux activités ?", max: 3, arretNA: true },
        { id: "m6", cat: "Machine / Matériels", label: "Existe-il des fuites d'huile au niveau de la machine ?", max: 3 },
        { id: "m7", cat: "Machine / Matériels", label: "Le palan et ses accessoires sont-ils en bon état ?", max: 3 },
        { id: "m8", cat: "Machine / Matériels", label: "Les SPARCK-TERSTER sont-ils reliés à la mise à la terre et en bon état ?", max: 2 },
        { id: "m9", cat: "Machine / Matériels", label: "La talqueuse présente-t-elle des fuites du talc ?", max: 2 },
        { id: "a1", cat: "L'aire de travail", label: "Les zones de travail et de stockage sont-elles bien aménagées ?", max: 3 },
        { id: "a2", cat: "L'aire de travail", label: "Les bacs à déchets et la poubelle sont-ils en place ?", max: 2 },
        { id: "a3", cat: "L'aire de travail", label: "Les parois de la machine sont-elles propres et bien nettoyées ?", max: 3 },
        { id: "a4", cat: "L'aire de travail", label: "Les voies de déplacement sont-elles aménagées ?", max: 2 },
        { id: "a5", cat: "L'aire de travail", label: "Le traçage du sol est-il bien clair ?", max: 2 },
        { id: "a6", cat: "L'aire de travail", label: "L'éclairage est-il suffisant ?", max: 2 },
        { id: "a7", cat: "L'aire de travail", label: "Absence des traces d'huile à côté de la machine", max: 3 },
        { id: "a8", cat: "L'aire de travail", label: "Absence de fuite d'eau au niveau du bac de refroidissement", max: 1 },
        { id: "a9", cat: "L'aire de travail", label: "Absence du talc sur le sol au niveau de la machine", max: 2 },
        { id: "inc", cat: "Incendie", label: "Les matériels de lutte contre l'incendie sont-ils adaptés, suffisants, vérifiés, accessibles et en place ?", max: 4 },
        { id: "f1", cat: "Formation", label: "L'opérateur a-t-il suivi une formation du module commun (sécurité) ?", max: 1, arretNA: true },
        { id: "f2", cat: "Formation", label: "L'opérateur est-il formé sur la machine ?", max: 1, arretNA: true }
      ]
    },
    {
      id: "SILANE", name: "Zones Silane", code: "PS-01/FC-115 v01", obj: 100,
      machines: ["Zone fût de silane (SIOPLAST 2)", "Zone fût de silane (TRO 1)", "Zone fût de silane (TRIOSTER 3)", "Zone fût de silane (MONOSIL 1)", "Zone fût de silane (MONOSIL 2)", "Zones des déchets de silane"],
      criteria: [
        { id: "s1", cat: "L'aire de travail", label: "Les fûts de SILANE sont-ils bien positionnés sur les bacs de rétention ?", max: 2, naOn: ["Zones des déchets de silane"] },
        { id: "s2", cat: "L'aire de travail", label: "Les accessoires (flexibles pompe et bouteille de silica-gel) sont-ils bien branchés", max: 1, naOn: ["Zones des déchets de silane"] },
        { id: "s3", cat: "L'aire de travail", label: "Les bacs de rétention sont-ils bien remplis d'eau ?", max: 1 },
        { id: "s4", cat: "L'aire de travail", label: "Absence de fuite de silane au niveau de la pompe de distribution", max: 1, naOn: ["Zones des déchets de silane"] },
        { id: "s5", cat: "L'aire de travail", label: "Absence des traces de silane au niveau du sol", max: 2 },
        { id: "s6", cat: "L'aire de travail", label: "La zone du fût est bien propre et aménagée", max: 1 },
        { id: "s7", cat: "L'aire de travail", label: "Le robinet d'eau et ses accessoires sont-ils en bon état ?", max: 2 },
        { id: "s8", cat: "L'aire de travail", label: "Les affichages SST (Instruction sécurité Silane, FDS interne, Codification des pictogrammes, Traitement des fûts vides et plaque de signalisation) sont-ils bien affichées ?", max: 5 },
        { id: "s9", cat: "L'aire de travail", label: "L'éclairage est-il suffisant ?", max: 1, naOn: ["Zones des déchets de silane"] },
        { id: "inc", cat: "Incendie", label: "Les matériels de lutte contre l'incendie sont-ils adaptés, suffisants, vérifiés accessibles et en place ?", max: 4 }
      ]
    },
    {
      id: "DECHETS", name: "Déchets", code: "PS-01/FC-27 v03", obj: 90,
      machines: ["Compacteuse", "Broyeur", "Dépouilleuse Câble", "Dégaineuse"],
      criteria: [
        { id: "epi1", cat: "EPI", label: "L'opérateur dispose-t-il de ses EPI ?", max: 3, arretNA: true },
        { id: "epi2", cat: "EPI", label: "Les EPI sont-ils convenables à l'activité ?", max: 3, arretNA: true },
        { id: "m1", cat: "Machine / Matériels", label: "Les parties tournantes de la machine sont-elles protégées ?", max: 4 },
        { id: "m2", cat: "Machine / Matériels", label: "Les armoires électriques sont-elles bien fermées et bien nettoyées ?", max: 4 },
        { id: "m3", cat: "Machine / Matériels", label: "Les organes de sécurité sont-ils en bon état ?", max: 4 },
        { id: "m4", cat: "Machine / Matériels", label: "Les câbles d'alimentation électrique et les prises de courant sont-ils en bon état ?", max: 3 },
        { id: "m5", cat: "Machine / Matériels", label: "L'opérateur dispose-t-il d'un outillage convenable aux activités ?", max: 3, arretNA: true },
        { id: "m6", cat: "Machine / Matériels", label: "Les cisailles hydrauliques sont-ils en bon état ?", max: 3 },
        { id: "m7", cat: "Machine / Matériels", label: "Existe-t-il des fuites d'huile au niveau de la machine ?", max: 3 },
        { id: "a1", cat: "L'aire de travail", label: "Les zones de travail et de stockage sont-elles bien aménagées ?", max: 3 },
        { id: "a2", cat: "L'aire de travail", label: "Les bacs à déchets et la poubelle sont-ils en place ?", max: 2 },
        { id: "a3", cat: "L'aire de travail", label: "Les parois de la machine sont-ils propres et bien nettoyés ?", max: 3 },
        { id: "a4", cat: "L'aire de travail", label: "Les voies de déplacement sont-elles aménagées ?", max: 2 },
        { id: "a5", cat: "L'aire de travail", label: "Le traçage du sol est-il bien clair ?", max: 2 },
        { id: "a6", cat: "L'aire de travail", label: "L'éclairage est-il suffisant ?", max: 2 },
        { id: "a7", cat: "L'aire de travail", label: "Absence de traces d'huile à côté de la machine ?", max: 3 },
        { id: "inc", cat: "Incendie", label: "Les matériels de lutte contre l'incendie sont-ils adaptés, suffisants, vérifiés, accéssibles et en place ?", max: 4 },
        { id: "f1", cat: "Formation", label: "L'opérateur a-t-il suivi une formation du module commun (sécurité) ?", max: 1, arretNA: true },
        { id: "f2", cat: "Formation", label: "L'opérateur est-il formé sur la machine ?", max: 1, arretNA: true }
      ]
    }
  ];
/* Zones arrêtées fin 2026 : plus proposées, mais leurs anciennes check-lists restent lisibles. */
const ZONES_ARCHIVE = [
    {
      id: 'CHARIOTS', name: 'Chariots Élév.', code: 'PS-01/FC-105 v01', obj: 90,
      machines: ['Atelier réparation chariots'],
      criteria: [
        { id: 'epi1', cat: 'EPI', label: 'Les opérateurs ont-ils des EPI ?', max: 3, arretNA: true },
        { id: 'epi2', cat: 'EPI', label: 'Les EPI sont-ils convenables aux activités ?', max: 3, arretNA: true },
        { id: 'm1', cat: 'Machine / Matériels', label: 'Armoires électriques fermées et nettoyées ?', max: 2 },
        { id: 'm2', cat: 'Machine / Matériels', label: 'Câbles alimentation et prises en bon état ?', max: 2 },
        { id: 'm3', cat: 'Machine / Matériels', label: 'Outillage convenable aux activités ?', max: 3, arretNA: true },
        { id: 'a1', cat: "L'aire de travail", label: 'Zones travail et stockage aménagées ?', max: 3 },
        { id: 'a2', cat: "L'aire de travail", label: 'Bacs à déchets (huiles, chiffons) et poubelle en place ?', max: 2 },
        { id: 'a3', cat: "L'aire de travail", label: 'Voies de déplacement aménagées ?', max: 2 },
        { id: 'a4', cat: "L'aire de travail", label: 'Éclairage suffisant ?', max: 2 },
        { id: 'a5', cat: "L'aire de travail", label: 'Absence produits inflammables non maîtrisés ?', max: 1 },
        { id: 'inc', cat: 'Incendie', label: "Matériels lutte contre l'incendie en place ?", max: 4 },
        { id: 'f1', cat: 'Formation', label: 'Formation module commun (sécurité) ?', max: 2, arretNA: true }
      ]
    },
    {
      id: 'MENUISERIE', name: 'Menuiserie N°1', code: 'PS-01/FC-94 v01', obj: 90,
      machines: ['Zone peinture'],
      criteria: [
        { id: 'epi1', cat: 'EPI', label: 'EPI disponibles ?', max: 3, arretNA: true },
        { id: 'epi2', cat: 'EPI', label: 'EPI convenables ?', max: 3, arretNA: true },
        { id: 'm1', cat: 'Machine / Matériels', label: 'Parties tournantes protégées ?', max: 4, naOn: ['Zone peinture'] },
        { id: 'm2', cat: 'Machine / Matériels', label: 'Armoires électriques fermées ?', max: 4, naOn: ['Zone peinture'] },
        { id: 'm3', cat: 'Machine / Matériels', label: 'Organes de sécurité en bon état ?', max: 4, naOn: ['Zone peinture'] },
        { id: 'm4', cat: 'Machine / Matériels', label: 'Appareils tronçonnage (meule/sauteuse/toupie) OK ?', max: 3, naOn: ['Zone peinture'] },
        { id: 'm5', cat: 'Machine / Matériels', label: 'Câbles et prises en bon état ?', max: 3 },
        { id: 'm6', cat: 'Machine / Matériels', label: 'Outillage convenable ?', max: 3, arretNA: true },
        { id: 'm7', cat: 'Machine / Matériels', label: 'Palan et accessoires en bon état ?', max: 3, naOn: ['Zone peinture'] },
        { id: 'm8', cat: 'Machine / Matériels', label: 'Appareil de peinture en bon état ?', max: 2 },
        { id: 'a1', cat: "L'aire de travail", label: 'Zones travail et stockage aménagées ?', max: 3 },
        { id: 'a2', cat: "L'aire de travail", label: 'Bacs à déchets et poubelle en place ?', max: 2 },
        { id: 'a3', cat: "L'aire de travail", label: 'Appareils de pression en bon état ?', max: 3 },
        { id: 'a4', cat: "L'aire de travail", label: 'Voies de déplacement aménagées ?', max: 2 },
        { id: 'a5', cat: "L'aire de travail", label: 'Éclairage suffisant ?', max: 2 },
        { id: 'a6', cat: "L'aire de travail", label: 'Absence traces peinture et solvant sur sol', max: 3 },
        { id: 'inc', cat: 'Incendie', label: "Matériels lutte contre l'incendie ?", max: 4 },
        { id: 'f1', cat: 'Formation', label: 'Formation module commun ?', max: 1, arretNA: true },
        { id: 'f2', cat: 'Formation', label: 'Formé sur la machine ?', max: 1, arretNA: true }
      ]
    }
  ];

const ORGANES_ZONES = [
    {
      id: 'ASSEMBLAGE', name: 'Assemblage', code: 'PS-01/FC-60 v03',
      machines: ['RL 1600', 'DRUM 1', 'DRUM 2'],
      na: {'RL 1600': [16, 17], 'DRUM 1': [0, 2, 4, 6, 8, 10, 11, 14], 'DRUM 2': [0, 2, 4, 6, 8, 10, 11, 14]},
      items: [
        'Interrupteur sécurité porte côté dérouleur',
        'Arrêt d\'urgence du dérouleur 1',
        'Interrupteur de sécurité dérouleur 1',
        'Arrêt d\'urgence du dérouleur 2',
        'Interrupteur de sécurité dérouleur 2',
        'Arrêt d\'urgence du dérouleur 3',
        'Interrupteur de sécurité dérouleur 3',
        'Arrêt d\'urgence du dérouleur 4',
        'Interrupteur de sécurité dérouleur 4',
        'Arrêt d\'urgence du dérouleur 5',
        'Interrupteur de sécurité dérouleur 5',
        'Interrupteur sécurité porte zone soleil',
        'Arrêt d\'urgence du soleil',
        'Interrupteur de sécurité du soleil',
        'Interrupteur de sécurité porte zone accumulateur',
        'Arrêt d\'urgence du tableau de commande',
        'Arrêt d\'urgence de la rubaneuse',
        'Interrupteur de sécurité de la rubaneuse',
        'Arrêt d\'urgence de l\'enrouleur'
      ]
    },
    {
      id: 'ISOLATION', name: 'Isolation', code: 'PS-01/FC-61 v03',
      machines: ['Troester 1', 'Monosil 1', 'Monosil 2'],
      perMachine: {'Troester 1': 18, 'Monosil 1': 15},
      items: [
        'Arrêt d\'urgence du dérouleur 1 « côté gauche »',
        'Arrêt d\'urgence du dérouleur 1 « côté droit »',
        'Arrêt d\'urgence de la commande du « dérouleur 1 »',
        'Arrêt d\'urgence du dérouleur 2 « côté gauche »',
        'Arrêt d\'urgence du dérouleur 2 « côté droit »',
        'Arrêt d\'urgence de la commande du « dérouleur 2 »',
        'Arrêt d\'urgence de la chenille 1 « côté gauche »',
        'Interrupteur de sécurité de la chenille 1',
        'Arrêt d\'urgence de la chenille 1 « côté droit »',
        'Arrêt d\'urgence de la commande machine',
        'Arrêt d\'urgence de la chenille 2 « côté gauche »',
        'Arrêt d\'urgence de la chenille 2 « côté droit »',
        'Interrupteur de sécurité de la chenille 2',
        'Arrêt d\'urgence de l\'accumulateur 1',
        'Arrêt d\'urgence de l\'accumulateur 2',
        'Interrupteur de sécurité du Spark-tester',
        'Arrêt d\'urgence de l\'enrouleur 1 « côté gauche »',
        'Arrêt d\'urgence de l\'enrouleur 1 « côté droit »',
        'Arrêt d\'urgence de la commande de l\'enrouleur 1',
        'Arrêt d\'urgence de l\'enrouleur 2 « côté gauche »',
        'Arrêt d\'urgence l\'enrouleur 2 « côté droit »',
        'Arrêt d\'urgence de la commande de « l\'enrouleur 2 »',
        'Arrêt d\'urgence de la petite extrudeuse'
      ]
    },
    {
      id: 'ARMURE', name: 'Armure', code: 'PS-01/FC-62 v06',
      machines: ['Armeuse 1', 'Armeuse 2', 'Armeuse 3', 'Armeuse 4', 'Armeuse 5', 'RUBANEUSE WTM'],
      na: {'RUBANEUSE WTM': [0, 1, 3, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19]},
      perMachine: {'Armeuse 1': 12, 'Armeuse 2': 10, 'Armeuse 3': 14, 'Armeuse 4': 18, 'Armeuse 5': 8},
      items: [
        'Arrêt d\'urgence du dérouleur « côté gauche/commande »',
        'Arrêt d\'urgence du « dérouleur 1 »',
        'Interrupteur de sécurité de la porte « dérouleur 1 »',
        'Arrêt d\'urgence du « dérouleur 2 »',
        'Interrupteur de sécurité de la porte « dérouleur 2 »',
        'Arrêt d\'urgence du dérouleur « côté droit »',
        'Interrupteur de sécurité du « Sparck-tester »',
        'Arrêt d\'urgence de la rubaneuse 1',
        'Interrupteur de sécurité de la rubaneuse 1',
        'Arrêt d\'urgence de la rubaneuse 2',
        'Interrupteur de sécurité de la rubaneuse 2',
        'Interrupteur de sécurité de la rubaneuse 2 (carter)',
        'Arrêt d\'urgence de la « commande machine »',
        'Interrupteur de sécurité de la chenille « côté gauche »',
        'Interrupteur de sécurité de la chenille « côté droit »',
        'Interrupteur de sécurité de la chenille',
        'Arrêt d\'urgence de la chenille',
        'Arrêt d\'urgence de la commande de l\'enrouleur',
        'Arrêt d\'urgence de l\'enrouleur « côté gauche »',
        'Arrêt d\'urgence de l\'enrouleur « côté droit »',
        'Arrêt d\'urgence de la rubaneuse (H1)',
        'Interrupteur sécurité de la rubaneuse (H1)',
        'Arrêt d\'urgence de la rubaneuse (H2)',
        'Interrupteur sécurité de la rubaneuse (H2)',
        'Arrêt d\'urgence de la rubaneuse (H3)',
        'Interrupteur sécurité de la rubaneuse (H3)'
      ]
    },
    {
      id: 'GAINAGE', name: 'Gainage', code: 'PS-01/FC-63 v03',
      machines: ['Gaineuse 1', 'Gaineuse 2', 'Gaineuse 3'],
      na: {'Gaineuse 1': [0, 1, 3, 4, 18, 19, 20], 'Gaineuse 2': [0, 1, 3, 4, 10, 11, 22, 23, 26, 27]},
      perMachine: {'Gaineuse 3': 26},
      items: [
        'Arrêt d\'urgence du dérouleur 1 « côté gauche »',
        'Arrêt d\'urgence du dérouleur 1 « côté droit »',
        'Arrêt d\'urgence de la commande du « dérouleur 1 »',
        'Arrêt d\'urgence du dérouleur 2 « côté gauche »',
        'Arrêt d\'urgence du dérouleur 2 « côté droit »',
        'Arrêt d\'urgence de la commande du « dérouleur 2 »',
        'Interrupteur de sécurité du sparck-tester du dérouleur',
        'Arrêt d\'urgence de la chenille 1 « côté gauche »',
        'Arrêt d\'urgence de la chenille 1 « côté droit »',
        'Interrupteur de sécurité de la chenille 1',
        'Arrêt d\'urgence du dévidoir de la rubaneuse',
        'Interrupteur de la matrice du ruban',
        'Arrêt d\'urgence de la commande machine',
        'Arrêt d\'urgence de la chenille 2 « côté gauche »',
        'Arrêt d\'urgence de la chenille 2 « côté droit »',
        'Interrupteur de sécurité de la chenille 2',
        'Arrêt d\'urgence 1 de l\'accumulateur',
        'Arrêt d\'urgence 2 de l\'accumulateur',
        'Arrêt d\'urgence de la chenille 3 « côté gauche »',
        'Arrêt d\'urgence de la chenille 3 « côté droit »',
        'Interrupteur de sécurité de la chenille 3',
        'Interrupteur de sécurité du sparck-tester de l\'enrouleur',
        'Arrêt d\'urgence de l\'enrouleur 1 « côté gauche »',
        'Arrêt d\'urgence de l\'enrouleur 1 « côté droit »',
        'Arrêt d\'urgence avec câble de l\'enrouleur 1',
        'Arrêt d\'urgence de la commande de l\'enrouleur 1',
        'Arrêt d\'urgence de l\'enrouleur 2 « côté gauche »',
        'Arrêt d\'urgence de l\'enrouleur 2 « côté droit »',
        'Arrêt d\'urgence avec câble de l\'enrouleur 2',
        'Arrêt d\'urgence de la commande de l\'enrouleur 2'
      ]
    },
    {
      id: 'NICOLETTI', name: 'Nicoletti / Dévidage', code: 'PS-01/FC-64 v04',
      machines: ['NICOLETTI 1', 'NICOLETTI 2', 'NICOLETTI 3', 'NICOLETTI 4', 'NEXTROM'],
      na: {'NEXTROM': [0, 1, 5]},
      items: [
        'Arrêt d\'urgence commande dérouleur',
        'Interrupteur de sécurité bras gauche du dérouleur',
        'Interrupteur de sécurité sparck-tester',
        'Arrêt d\'urgence tableau de commande',
        'Arrêt d\'urgence commende enrouleur',
        'Interrupteur de sécurité bras gauche d\'enrouleur'
      ]
    },
    {
      id: 'DECHETS', name: 'Traitement des déchets', code: 'PS-01/FC-86 v03',
      machines: ['Compacteuse', 'Broyeur', 'Dépouilleuse Câble', 'Dégaineuse'],
      na: {'Compacteuse': [1, 2, 4], 'Broyeur': [0, 3, 4], 'Dépouilleuse Câble': [0, 2, 3], 'Dégaineuse': [0, 4]},
      items: [
        'Interrupteur de sécurité',
        'Arrêt d\'urgence émission',
        'Arrêt d\'urgence réception',
        'Arrêt d\'urgence de la commande',
        'Protecteur de sécurité'
      ]
    }
  ];
const ORGANES_ZONES_HIST = [
    {
      id: 'ASSEMBLAGE', name: 'Assemblage', code: 'PS-01/FC-60 v02',
      machines: ['RL 1600', 'DRUM 1', 'DRUM 2'],
      items: [
        'Arrêt d\'urgence du dérouleur 1', 'Interrupteur de sécurité 1',
        'Arrêt d\'urgence du dérouleur 2', 'Interrupteur de sécurité 2',
        'Arrêt d\'urgence du dérouleur 3', 'Interrupteur de sécurité 3',
        'Arrêt d\'urgence du dérouleur 4', 'Interrupteur de sécurité 4',
        'Arrêt d\'urgence du dérouleur 5', 'Interrupteur de sécurité 5',
        'Arrêt d\'urgence du soleil', 'Arrêt d\'urgence du tableau de commande',
        'Arrêt d\'urgence de la rubanneuse', 'Interrupteur de sécurité de la rubanneuse',
        'Arrêt d\'urgence de l\'enrouleur'
      ]
    },
    {
      id: 'ISOLATION', name: 'Isolation', code: 'PS-01/FC-61 v02',
      machines: ['Troester 1', 'Monosil 1', 'Monosil 2'],
      items: [
        'Arrêt d\'urgence dérouleur 1 côté gauche', 'Arrêt d\'urgence dérouleur 1 côté droit', 'Arrêt d\'urgence commande dérouleur 1',
        'Arrêt d\'urgence dérouleur 2 côté gauche', 'Arrêt d\'urgence dérouleur 2 côté droit', 'Arrêt d\'urgence commande dérouleur 2',
        'Arrêt d\'urgence chenille 1 côté gauche', 'Interrupteur sécurité chenille 1', 'Arrêt d\'urgence chenille 1 côté droit',
        'Arrêt d\'urgence commande machine',
        'Arrêt d\'urgence chenille 2 côté gauche', 'Arrêt d\'urgence chenille 2 côté droit', 'Interrupteur sécurité chenille 2',
        'Arrêt d\'urgence 1 accumulateur', 'Arrêt d\'urgence 2 accumulateur', 'Interrupteur sécurité Sparktester',
        'Arrêt d\'urgence enrouleur 1 gauche', 'Arrêt d\'urgence enrouleur 1 droit', 'Arrêt d\'urgence commande enrouleur 1',
        'Arrêt d\'urgence enrouleur 2 gauche', 'Arrêt d\'urgence enrouleur 2 droit', 'Arrêt d\'urgence commande enrouleur 2'
      ]
    },
    {
      id: 'ARMURE', name: 'Armure', code: 'PS-01/FC-62 v05',
      machines: ['Armeuse 1', 'Armeuse 2', 'Armeuse 3', 'Armeuse 4', 'Armeuse 5', 'RUBANEUSE WTM'],
      items: [
        'Arrêt d\'urgence dérouleur côté gauche', 'Arrêt d\'urgence dérouleur 1 (WTM)', 'Interrupteur porte dérouleur 1',
        'Arrêt d\'urgence dérouleur 2 (WTM)', 'Interrupteur porte dérouleur 2', 'Arrêt d\'urgence dérouleur côté droit',
        'Interrupteur sécurité Sparck-tester', 'Arrêt d\'urgence de la rubaneuse', 'Interrupteur sécurité rubaneuse',
        'Arrêt d\'urgence commande machine', 'Interrupteur sécurité chenille côté gauche',
        'Interrupteur sécurité chenille côté droit', 'Arrêt d\'urgence de la chenille',
        'Arrêt d\'urgence commande enrouleur', 'Arrêt d\'urgence enrouleur côté gauche', 'Arrêt d\'urgence enrouleur côté droit',
        'Arrêt d\'urgence rubaneuse (H1)', 'Interrupteur sécurité rubaneuse (H1)',
        'Arrêt d\'urgence rubaneuse (H2)', 'Interrupteur sécurité rubaneuse (H2)',
        'Arrêt d\'urgence rubaneuse (H3)', 'Interrupteur sécurité rubaneuse (H3)'
      ]
    },
    {
      id: 'GAINAGE', name: 'Gainage', code: 'PS-01/FC-63 v02',
      machines: ['Gaineuse 1', 'Gaineuse 2', 'Gaineuse 3'],
      items: [
        'Arrêt d\'urgence dérouleur 1 gauche', 'Arrêt d\'urgence dérouleur 1 droit', 'Arrêt d\'urgence commande dérouleur 1',
        'Arrêt d\'urgence dérouleur 2 gauche', 'Arrêt d\'urgence dérouleur 2 droit', 'Arrêt d\'urgence commande dérouleur 2',
        'Interrupteur sécurité sparck-tester dérouleur',
        'Arrêt d\'urgence chenille 1 gauche', 'Arrêt d\'urgence chenille 1 droit', 'Interrupteur sécurité chenille 1',
        'Arrêt d\'urgence dévidoir rubaneuse', 'Arrêt d\'urgence extrudeuse colle', 'Arrêt d\'urgence bac de freinage', 'Arrêt d\'urgence extrudeuse',
        'Arrêt d\'urgence commande machine', 'Arrêt d\'urgence chenille 2 gauche', 'Arrêt d\'urgence chenille 2 droit', 'Interrupteur sécurité chenille 2',
        'Arrêt d\'urgence 1 accumulateur', 'Arrêt d\'urgence 2 accumulateur',
        'Arrêt d\'urgence chenille 3 gauche', 'Arrêt d\'urgence chenille 3 droit', 'Interrupteur sécurité sparck-tester enrouleur',
        'Arrêt d\'urgence enrouleur 1 gauche', 'Arrêt d\'urgence enrouleur 1 droit', 'Arrêt d\'urgence commande enrouleur 1',
        'Arrêt d\'urgence enrouleur 2 gauche', 'Arrêt d\'urgence enrouleur 2 droit', 'Arrêt d\'urgence commande enrouleur 2'
      ]
    },
    {
      id: 'NICOLETTI', name: 'Nicoletti / Dévidage', code: 'PS-01/FC-64 v03',
      machines: ['NICOLETTI 1', 'NICOLETTI 2', 'NICOLETTI 3', 'NICOLETTI 4', 'NEXTROM'],
      items: [
        'Arrêt d\'urgence commande dérouleur', 'Interrupteur sécurité bras gauche dérouleur',
        'Interrupteur sécurité bras droit dérouleur', 'Interrupteur sécurité sparck-tester',
        'Arrêt d\'urgence tableau de commande', 'Arrêt d\'urgence commande enrouleur',
        'Interrupteur sécurité bras gauche enrouleur', 'Interrupteur sécurité bras droit enrouleur'
      ]
    }
  ];
function zoneForRecord(r){ if(!r) return null; const c=r.code, zn=r.zone; return (c&&ORGANES_ZONES.find(z=>z.code===c))||(c&&ORGANES_ZONES_HIST.find(z=>z.code===c))||ORGANES_ZONES.find(z=>z.name===zn)||ORGANES_ZONES_HIST.find(z=>z.name===zn)||null; }



const PALANS_EQUIP = [
    '5T — RL 1600', '5T — ARMURE', '5T — DRUM TWISTER', '0.5T — GAINEUSE 1', '2T — GAINEUSE 3', '2T — TRO 1',
    '0.5T — ARMEUSE 1/2', '0.5T — ARMEUSE 3', '0.5T — ARMEUSE 4',
    '0.5T — ARMEUSE 5', '0.5T — NICOLETTI 1'
  ];

const PALANS_CRITERIA = [
    'Absence de fissures sur la boîte à commande',
    'La boîte à commande fonctionne normalement',
    "L'arrêt d'urgence est en bon état",
    "L'arrêt d'urgence fonctionne normalement",
    "Le câble d'alimentation de la boîte à commande est en bon état",
    'Le câble ou la chaîne de maintien de la boîte à commande est en bon état',
    'Les crochets de manutention sont en bon état (absence de déformations ou fissures)',
    'Absence de déformations, de rouille ou de fissures sur la chaîne de manutention',
    'Les anneaux de manutention sont en bon état',
    'Le crochet de levage a une bonne rotation',
    'Le linguet de sécurité est en bon état de fonctionnement',
    'Le support de la poulie de renvoi est en bon état',
    'Absence des déformations, de rouille ou de fissures sur la chaîne de levage',
    'Le câble de levage est en bon état',
    "Présence d'huile sur toute la longueur de la chaîne de levage",
    'Le bac à chaîne est bien attaché',
    'Absence de bruit au niveau du moteur',
    'Le système de freinage fonctionne normalement',
    "Absence d'endommagement sur le câble d'alimentation",
    "Absence d'endommagement sur la potence du palan",
    'Pivotement libre de la potence',
    "Absence d'endommagement sur le fer de roulement",
    'Le chariot de déplacement est en bon état'
  ];

// Critères non applicables (N.A., grisés) par palan — index 0-based dans PALANS_CRITERIA
const PALANS_NA = {
    '5T — RL 1600': [4, 5, 12, 14, 15],
    '5T — ARMURE': [12, 14, 15],
    '5T — DRUM TWISTER': [4, 5, 12, 14, 15],
    '0.5T — GAINEUSE 1': [7, 8, 11, 13],
    '2T — GAINEUSE 3': [0, 1, 2, 3, 4, 5, 7, 8, 11, 13, 15, 16, 18],
    '2T — TRO 1': [0, 1, 2, 3, 4, 5, 7, 8, 11, 13, 15, 16, 18, 19, 20, 21, 22],
    '0.5T — ARMEUSE 1/2': [7, 8, 11, 13],
    '0.5T — ARMEUSE 3': [7, 8, 11, 13],
    '0.5T — ARMEUSE 4': [7, 8, 11, 13],
    '0.5T — ARMEUSE 5': [7, 8, 11, 13],
    '0.5T — NICOLETTI 1': [7, 8, 11, 13]
  };

const PALANS_EMPLACEMENTS = [
    'Boîte à commande',
    "Arrêt d'urgence",
    "Câble d'alimentation de la boîte à commande",
    'Câble ou chaîne de maintien de la boîte à commande',
    'Crochets de manutention',
    'Chaîne de manutention',
    'Anneaux de manutention',
    'Crochet de levage',
    'Linguet de sécurité',
    'Support de la poulie de renvoi',
    'Chaîne de levage',
    'Câble de levage',
    'Bac à chaîne',
    'Moteur',
    'Système de freinage',
    "Câble d'alimentation",
    'Potence du palan',
    'Fer de roulement',
    'Chariot de déplacement'
  ];

function critItemLabel(it) {
    return typeof it === 'string' ? it : (it && it.label ? String(it.label) : '');
  }

function critItemMax(it) {
    return (it && typeof it === 'object' && Number(it.max) > 0) ? Math.round(Number(it.max)) : 1;
  }

function matchCritCat(label) {
    const l = (label || '').toLowerCase();
    if (l.includes('affichages')) return 'Autre';
    if (l.includes('organes de sécurité')) return 'Organes de sécurité';
    if (l.includes('parties tournantes') || l.includes('portes')) return 'Parties tournantes';
    if (l.includes('portes de la machine')) return 'Parties tournantes';
    if (l.includes('armoires') || l.includes('câbles') || l.includes('sparck') || l.includes('spark')) return 'Armoires électriques';
    if (l.includes('palan')) return 'Palan / Levage';
    if (l.includes('huile') || l.includes('silane') || l.includes('eau')) return 'Fuites / Propreté';
    if (l.includes('traçage') || l.includes('déplacement') || l.includes('bacs') || l.includes('zones de travail') || l.includes('éclairage') || l.includes('parois')) return 'Traçage / 5S';
    if (l.includes('incendie') || l.includes('gaz')) return 'Incendie';
    if (l.includes('epi')) return 'EPI';
    return 'Autre';
  }

function isGraveBonCriterion(label, cat) {
    const s = ((label || '') + ' ' + (cat || '')).toLowerCase();
    if (s.includes('affichages')) return false;
    return s.includes('organes de sécurité')
      || s.includes('parties tournantes')
      || s.includes('câbles')
      || s.includes('portes de la machine')
      || s.includes('porte de protection')
      || s.includes('sparck')
      || s.includes('spark')
      || s.includes('palan')
      || s.includes('incendie')
      || s.includes('silane')
      || s.includes('gaz');
  }

function getOrganesItemsForZone(zoneName) {
    const zn = (zoneName || '').toLowerCase();
    let oz = ORGANES_ZONES.find(x =>zn.includes(x.id.toLowerCase()) || x.name.toLowerCase().includes(zn));
    if (!oz && zn.includes('dévid')) oz = ORGANES_ZONES.find(x =>x.id === 'NICOLETTI');
    if (oz) return oz.items.map(critItemLabel);
    return [
      "Arrêt d'urgence commande machine", "Arrêt d'urgence dérouleur", "Arrêt d'urgence enrouleur",
      "Interrupteur de sécurité porte", "Interrupteur sécurité Spark-tester", "Barrière / Garde-corps"
    ];
  }

function getOrganesItemsForMachine(zoneName, machineName, typeFilter) {
    const zo = ORGANES_ZONES.find(z => z.name === zoneName || z.id === String(zoneName).toUpperCase()) || ORGANES_ZONES.find(z => (z.name||'').toLowerCase().includes(String(zoneName||'').toLowerCase()));
    let items = zo ? zo.items.slice() : getOrganesItemsForZone(zoneName);
    if (zo) {
      const find = o => o && (Object.keys(o).find(k => normMach(k) === normMach(machineName)) || Object.keys(o).find(k => (machineName||'').toLowerCase().includes(k.toLowerCase())));
      const kna = find(zo.na);
      if (kna) { const S = new Set(zo.na[kna]); items = items.filter((_, i) => !S.has(i)); }
      else { const kp = find(zo.perMachine); if (kp) items = items.slice(0, zo.perMachine[kp]); }
    }
    if (typeFilter === 'AU') items = items.filter(it => it.toLowerCase().includes('arrêt') || it.toLowerCase().startsWith('au '));
    else if (typeFilter === 'INTERR') items = items.filter(it => it.toLowerCase().includes('interrupteur'));
    return items;
  }

function normMach(m) {
    return (/silane/i.test(m || '') ? String(m) : String(m || '').split('(')[0])
      .split('—')[0]
      .toLowerCase()
      .replace(/nicoll?itt?i/g, 'nicoletti')
      .replace(/nicol+e?t+i/g, 'nicoletti')
      .replace(/[^a-z0-9]/g, '');
  }

function normEmp(s) {
    return (s || '')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/\b(arret d'urgence|arret urgence|au|interrupteur de securite|interrupteur securite|interrupteur|du|de la|de l'|de|des|sur|le|la|les)\b/g, ' ')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

function cleanZoneLabel(zone, machine) {
    let z = String(zone || '').trim();
    const m = String(machine || '').trim();
    if (!z) return 'IMACAB';
    if (m) {
      const mEsc = m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const leadRe = new RegExp('^' + mEsc + '\\s*\\((.*)\\)$', 'i');
      const lm = z.match(leadRe);
      if (lm && lm[1]) z = lm[1].trim();
      const leadRe2 = new RegExp('^' + mEsc + '\\s*\\((.*)\\)$', 'i');
      const lm2 = z.match(leadRe2);
      if (lm2 && lm2[1]) z = lm2[1].trim();
      if (z.includes('—')) {
        const parts = z.split('—').map(s => s.trim()).filter(Boolean);
        const filtered = parts.filter(p => normMach(p) !== normMach(m) && !/^0\.?5\s*t$/i.test(p));
        if (filtered.length) z = filtered.join(' — ');
      }
    }
    return z || 'IMACAB';
  }

function formatEcartTitle(ec) {
    if (!ec) return 'IMACAB';
    const m = String(ec.machine || '').trim();
    const z = cleanZoneLabel(ec.zone, m);
    if (!m) return z;
    if (!z || normMach(z) === normMach(m)) return m;
    return `${m} (${z})`;
  }

function inferActionNature(ecOrText) {
    if (ecOrText && typeof ecOrText === 'object') {
      if (ecOrText.nature === 'Amélioration') return 'Amélioration';
      if (ecOrText.nature === 'Corrective') return 'Corrective';
      const txt = [ecOrText.type, ecOrText.desc, ecOrText.action, ecOrText.organe].filter(Boolean).join(' ');
      if (/am[ée]lioration|amelioration|\bajout(?:er)?\b|\brajout/i.test(txt)) return 'Amélioration';
      return 'Corrective';
    }
    if (typeof ecOrText === 'string' && /am[ée]lioration|amelioration|\bajout(?:er)?\b|\brajout/i.test(ecOrText)) {
      return 'Amélioration';
    }
    return 'Corrective';
  }

function isTechCanal(c) {
    return String(c || '').startsWith('Agent Technique');
  }

function inferGravite(critCat, organe) {
    const c = String(critCat || '').toLowerCase();
    const o = String(organe || '').toLowerCase();
    const s = (c + ' ' + o).trim();
    // Améliorations are never NC Majeures
    if (inferActionNature(o) === 'Amélioration') return 'MIN';
    // Palans : seuls « présence d'huile sur la chaîne de levage » et « bruit du moteur » sont Mineurs (pas de FO-02 forcée) ; le reste est Majeur
    if ((c.includes('palan') || c.includes('levage')) && /\bhuile\b|\bbruit\b/i.test(o)) return 'MIN';
    // 5S (traçage, peinture, rangement, propreté, déchets, fuites mineures) -> always Mineure
    if (c.includes('traçage') || c.includes('5s') || c.includes('fuites') || c.includes('propreté')) {
      if (!s.includes('silane') && !s.includes('gaz') && !s.includes('incendie')) return 'MIN';
    }
    if (/tra[çc]age|peinture|rangement|propret[ée]|nettoyage|poubelle|bac [àa] d[ée]chet|[ée]clairage|parois/i.test(o) && !/tournante|grillage|organe|arr[êe]t|interrupteur|armoire|palan|silane|gaz|incendie/i.test(o)) {
      return 'MIN';
    }
    // Low garde-corps / butée (bobine protection) is Mineure unless it protects access to a rotating part / fall hazard
    if (/garde[- ]?corps|but[ée]e/i.test(o) && !/tournante|grillage|porte grillag|acc[èe]s|chute|hauteur/i.test(o)) {
      return 'MIN';
    }
    if (s.includes('organe') || s.includes('arrêt') || s.includes('interrupteur') || s.includes('tournante') || s.includes('grillage') || s.includes('barrière') || s.includes('carter') || s.includes('porte') || s.includes('armoire') || s.includes('sparck') || s.includes('spark') || s.includes('câble') || s.includes('palan') || s.includes('linguet') || s.includes('incendie') || s.includes('silane') || s.includes('gaz')) {
      return 'MAJ';
    }
    return 'MIN';
  }

var PALAN_TO_MACHINES = {
    '5T — RL 1600': ['RL 1600'],
    '5T — ARMURE': ['ARMEUSE 1', 'ARMEUSE 2', 'ARMEUSE 3', 'ARMEUSE 4', 'ARMEUSE 5', 'RUBANEUSE WTM'],
    '5T — DRUM TWISTER': ['DRUM 1', 'DRUM 2'],
    '0.5T — GAINEUSE 1': ['GAINEUSE 1'],
    '2T — GAINEUSE 3': ['GAINEUSE 3'],
    '2T — TRO 1': ['TRO 1'],
    '0.5T — ARMEUSE 1/2': ['ARMEUSE 1', 'ARMEUSE 2'],
    '0.5T — ARMEUSE 3': ['ARMEUSE 3'],
    '0.5T — ARMEUSE 4': ['ARMEUSE 4'],
    '0.5T — ARMEUSE 5': ['ARMEUSE 5'],
    '0.5T — NICOLETTI 1': ['NICOLETTI 1', 'NICOLLITI 1']
  };

function machinesMatchCross(a, b, critCat) {
    const na = normMach(a), nb = normMach(b);
    if (!na || !nb) return false;
    if (na === nb) return true;
    if (critCat === 'Palan / Levage') {
      for (const [pal, machs] of Object.entries(PALAN_TO_MACHINES)) {
        const np = normMach(pal);
        const nmList = machs.map(normMach);
        if (na === np && nmList.includes(nb)) return true;
        if (nb === np && nmList.includes(na)) return true;
      }
    }
    return false;
  }

function buildProHseActionFromCrit(label, obs) {
    const l = (label || '').toLowerCase();
    const o = (obs || '').trim();
    if (l.includes('parties tournantes')) return { desc: 'Protection des parties tournantes non conforme (accès non sécurisé)', action: 'Réparer / remettre en place le carter ou la barrière des parties tournantes' };
    if (l.includes('armoires')) return { desc: 'Armoire électrique non fermée ou encrassée', action: "Nettoyer, fermer et sécuriser l'armoire électrique" };
    if (l.includes('organes de sécurité')) return { desc: "Défaillance d'un organe de sécurité (Arrêt d'urgence / interrupteur)", action: "Contrôler et réparer l'organe de sécurité défectueux" };
    if (l.includes('portes')) return { desc: 'Porte de protection défectueuse ou non fermée', action: 'Réparer la fermeture et le verrouillage de la porte de protection' };
    if (l.includes('outillage')) return { desc: 'Outillage non conforme ou inadapté au poste', action: "Remplacer / mettre à disposition l'outillage adapté et conforme" };
    if (l.includes("traces d'huile") || l.includes("fuites d'huile")) return { desc: "Présence de fuite ou traces d'huile au poste", action: "Traiter la fuite d'huile, nettoyer la zone et poser un bac de rétention" };
    if (l.includes('palan')) return { desc: 'Anomalie sur le palan ou ses accessoires de levage', action: 'Vérifier et remettre en état le palan et ses accessoires (linguet, chaîne, potence)' };
    if (l.includes('sparck') || l.includes('spark')) return { desc: 'Mise à la terre du Spark-tester non conforme', action: 'Raccorder et vérifier la mise à la terre du Spark-tester' };
    if (l.includes('zones de travail')) return { desc: 'Zone de travail / stockage encombrée ou mal aménagée', action: 'Dégager, réaménager et ranger la zone de travail et de stockage (5S)' };
    if (l.includes('bacs à déchets') || l.includes('poubelle')) return { desc: 'Bacs à déchets / poubelles absents ou pleins', action: 'Mettre en place et vider les bacs à déchets et poubelles de tri' };
    if (l.includes('parois')) return { desc: 'Parois de la machine encrassées', action: 'Nettoyer les parois et surfaces de la machine (5S)' };
    if (l.includes('voies de déplacement')) return { desc: 'Voie de circulation encombrée ou non dégagée', action: 'Dégager et sécuriser les voies de déplacement' };
    if (l.includes('traçage')) return { desc: 'Traçage au sol effacé ou peu visible', action: 'Refaire / rafraîchir le traçage au sol de la zone' };
    if (l.includes('éclairage')) return { desc: 'Éclairage insuffisant au poste de travail', action: 'Remplacer / renforcer les luminaires du poste' };
    if (l.includes('solvants')) return { desc: 'Zone de stockage des solvants mal rangée', action: 'Ranger la zone des solvants et vérifier étiquetage / rétention' };
    if (l.includes('incendie')) return { desc: "Matériel de lutte contre l'incendie inaccessible ou non conforme", action: "Dégager l'accès et vérifier les moyens de lutte contre l'incendie" };
    if (l.includes('câbles')) return { desc: "Câble d'alimentation ou prise endommagé(e)", action: "Remplacer / sécuriser le câble d'alimentation ou la prise" };
    if (l.includes('silane')) return { desc: 'Anomalie ou fuite détectée sur le circuit silane', action: "Contrôler l'étanchéité du circuit silane et nettoyer la zone du fût" };
    if (l.includes('refroidissement') || l.includes("fuite eau")) return { desc: "Fuite d'eau au bac de refroidissement", action: "Réparer la fuite d'eau du bac de refroidissement et assécher le sol" };
    if (l.includes('gaz')) return { desc: 'Branchement ou accessoires bouteille de gaz non conformes', action: 'Contrôler les branchements, détendeur et fixation de la bouteille de gaz' };
    const clean = (label || 'Anomalie SST').replace(/\s*\?+$/, '').trim();
    return { desc: o || clean, action: o ? ('Traiter : ' + o) : ('Corriger : ' + clean) };
  }

function findZoneForTournee(rec) {
    return ZONES_TOURNEE.find(z =>z.code === rec.code)
      || ZONES_TOURNEE.find(z =>z.name.toLowerCase() === (rec.zone || '').toLowerCase())
      || ZONES_TOURNEE.find(z =>z.machines.includes(rec.machine))
      || ZONES_ARCHIVE.find(z =>z.code === rec.code || z.machines.includes(rec.machine))
      || null;
  }

function getEffectiveTourneeScores(rec) {
    const z = findZoneForTournee(rec);
    if (!z) return { scores: {}, reconstructed: false };
    const hasSaved = rec.scores && typeof rec.scores === 'object' && Object.keys(rec.scores).length >0;
    if (hasSaved) return { scores: { ...rec.scores }, reconstructed: false };

    const isArret = rec.etat === 'Arrêt';
    const sc = {};
    z.criteria.forEach(c => {
      const na = (isArret && c.arretNA) || (c.naOn && c.naOn.includes(rec.machine));
      sc[c.id] = na ? 'NA' : c.max;
    });

    // 1. Apply exact orgScore ONLY if explicitly < orgMax
    if (rec.orgScore !== null && rec.orgScore !== undefined && rec.orgMax && Number(rec.orgScore) < Number(rec.orgMax)) {
      const oc = z.criteria.find(c =>sc[c.id] !== 'NA' && matchCritCat(c.label) === 'Organes de sécurité');
      if (oc) sc[oc.id] = Math.max(0, Math.min(oc.max, Number(rec.orgScore)));
    }

    // 2. Apply explicit observations like "Traçage sol = 1", "Organes sécu = 2", "Palan = 2"
    const obsL = (rec.obs || '').toLowerCase();
    if (/organes?\s*s[ée]c?u?\s*=\s*(\d+)/i.test(obsL)) {
      const v = Number(obsL.match(/organes?\s*s[ée]c?u?\s*=\s*(\d+)/i)[1]);
      const oc = z.criteria.find(c =>sc[c.id] !== 'NA' && matchCritCat(c.label) === 'Organes de sécurité');
      if (oc) sc[oc.id] = Math.max(0, Math.min(oc.max, v));
    }
    if (/tra[çc]age(?:\s*sol)?\s*=\s*(\d+)/i.test(obsL)) {
      const v = Number(obsL.match(/tra[çc]age(?:\s*sol)?\s*=\s*(\d+)/i)[1]);
      const tc = z.criteria.find(c =>sc[c.id] !== 'NA' && /tra[çc]age/i.test(c.label));
      if (tc) sc[tc.id] = Math.max(0, Math.min(tc.max, v));
    }
    if (/palan\s*=\s*(\d+)/i.test(obsL)) {
      const v = Number(obsL.match(/palan\s*=\s*(\d+)/i)[1]);
      const pc = z.criteria.find(c =>sc[c.id] !== 'NA' && matchCritCat(c.label) === 'Palan / Levage');
      if (pc) sc[pc.id] = Math.max(0, Math.min(pc.max, v));
    }

    const calcSum = () =>z.criteria.reduce((s, c) =>s + (sc[c.id] === 'NA' ? 0 : Number(sc[c.id] ?? c.max)), 0);

    // 3. Apply linked same-date écarts, then open écarts for this machine (if points are still missing)
    const sameDateEcarts = (db.ecarts || []).filter(e =>e.machine === rec.machine && e.date === rec.date);
    const openMachEcarts = (db.ecarts || []).filter(e =>e.machine === rec.machine && e.date !== rec.date && e.statut !== 'Réalisé');
    [...sameDateEcarts, ...openMachEcarts].forEach(ec => {
      if (calcSum() <= (Number(rec.score) || 0)) return;
      const m = (ec.desc || '').match(/\((\d+)\s*\/\s*(\d+)\)/);
      const crit = z.criteria.find(c =>sc[c.id] !== 'NA' && (
        (ec.critCat && matchCritCat(c.label) === ec.critCat) ||
        (ec.desc && c.label && ec.desc.toLowerCase().includes(c.label.toLowerCase().slice(0, 18)))
      ));
      if (crit) {
        if (m) {
          sc[crit.id] = Math.max(0, Math.min(crit.max, Number(m[1])));
        } else if (sc[crit.id] === crit.max && crit.max >0) {
          const diff = calcSum() - (Number(rec.score) || 0);
          sc[crit.id] = Math.max(0, crit.max - Math.min(diff, crit.max));
        }
      }
    });

    // Never guess or invent a defect on Organes de sécurité if no écart/obs explains the remaining diff
    return { scores: sc, reconstructed: true };
  }

function getChecklistPlanifObsForMachine(machine, d, mr) {
    const nm = normMach(machine);
    const matches = (db.ecarts || []).filter(e => {
      if (normMach(e.machine) !== nm) return false;
      if (inferActionNature(e) === 'Amélioration') return false;
      const hasBon = !!String(e.bon || '').trim();
      const isMaj = (e.gravite || inferGravite(e.critCat, e.organe || e.desc)) === 'MAJ';
      if (!hasBon && !isMaj) return false;
      return e.date === d || e.statut !== 'Réalisé';
    });
    const seen = new Set();
    const lines = [];
    matches.forEach(ec => {
      const bonStr = String(ec.bon || '').trim();
      const actStr = String(ec.action || ec.desc || ec.organe || '').trim();
      const key = (bonStr + '|' + actStr.toLowerCase()).trim();
      if (!actStr || seen.has(key)) return;
      seen.add(key);
      if (bonStr) {
        lines.push(ec.statut === 'Réalisé'
          ? `Réalisé : ${actStr} (Bon N° ${bonStr})`
          : `Planifié pour réparation : ${actStr} — Bon N° ${bonStr}`);
      } else {
        lines.push(`Planifié pour réparation (Attente N° Bon) : ${actStr}`);
      }
    });
    if (mr && mr.obs && String(mr.obs).trim()) {
      const mo = String(mr.obs).trim();
      if (!lines.some(l => l.toLowerCase().includes(mo.toLowerCase()))) lines.push(mo);
    }
    return lines;
  }

/* ── Feuilles officielles : un seul modèle, rendu en HTML (aperçu, PDF) et en Word ── */
const FEUILLES = {
    ARMURE: { t: 'ARMURE', s: 'Filière Energie', d: '23/06/2025' }, ASSEMBLAGE: { t: 'Assemblage', s: 'Filière Énergie', d: '13/06/2022' },
    ISOLATION: { t: 'ISOLATION', s: 'Filière Énergie', d: '21/12/2021', sansObs: 1, sansBande: 1, visa2: 'Visa Responsable sécurité' }, GAINAGE: { t: 'Gainage', s: 'Filière Energie', d: '20/12/2019' },
    DEVIDAGE: { t: 'Dévidage', s: 'Filière Energie', d: '13/06/2022' }, DECHETS: { t: 'Atelier de traitement des déchets', s: '', d: '01/01/2027', police: 'Times New Roman', visa2: '' },
    SILANE: { t: 'zones silane', s: '', d: '30/05/2023', dl: 'Date de création', tete: 'Zones', police: 'Times New Roman', sansOp: 1 }
  };
const nomColonne = m => /silane \(/i.test(m) ? m.replace(/^.*\((.*)\)$/, '$1').replace('TRIOSTER', 'TRO') : m;
const POINTS = n => '.'.repeat(n);
function modeleChecklist(rec) {
    const z = findZoneForTournee(rec); if (!z) return null;
    const f = FEUILLES[z.id] || { t: z.name, s: 'Filière Énergie', d: '' }, d = rec.date || TODAY, par = {};
    z.machines.forEach(m => { const r = normMach(m) === normMach(rec.machine) ? rec : (db.tournees || []).find(t => t.date === d && (!rec.poste || t.poste === rec.poste) && normMach(t.machine) === normMach(m)); if (r) par[m] = r; });
    const ms = z.id === 'SILANE' ? [...z.machines].sort((a, b) => /déchets/i.test(b) - /déchets/i.test(a)) : z.machines, rs = ms.map(m => par[m]).filter(Boolean), eff = {}; ms.forEach(m => { if (par[m]) eff[m] = getEffectiveTourneeScores(par[m]).scores; });
    const prem = k => rec[k] && rec[k] !== '—' ? rec[k] : (rs.map(r => r[k]).find(x => x && x !== '—') || ''), ag = getAgentTechniqueForMachine(rec.machine || ms[0]), [code, ver] = String(z.code).split(/\s+/);
    const n = ms.length, L = 10770, wC = 430, wN = 560, wM = n >= 6 ? 1010 : n === 5 ? 1090 : n === 4 ? 1330 : 1500, wE = L - wC - wN - n * wM, e1 = Math.round(wE * .45), W = [wC, e1, wE - e1, wN, ...ms.map(() => wM)], G = 'BFBFBF', NA = '8C8C8C';
    const naDe = (c, m) => (c.naOn || []).some(x => normMach(x) === normMach(m)), rows = [];
    rows.push({ h: 300, c: [{ t: 'Exigences', b: 1, sz: 20, al: 'center', span: 3, vm: 1, ft: 'Times New Roman' }, { t: 'Note', b: 1, sz: 19, al: 'center', vert: z.id !== 'GAINAGE', vm: 1, ft: 'Times New Roman' }, { t: f.tete || 'Machines & opérateurs', b: 1, sz: 21, al: 'center', span: n, ft: 'Times New Roman' }] });
    const cont = [{ span: 3, vm: 2 }, { vm: 2 }];
    rows.push({ h: 380, c: [...cont, ...ms.map(m => ({ t: nomColonne(m), b: 1, sz: n >= 6 ? 16 : 18, al: 'center', ft: 'Times New Roman' }))] });
    if (!f.sansOp) rows.push({ h: 640, c: [...cont, ...ms.map(m => { const o = par[m] && par[m].operateur && par[m].operateur !== '—' ? par[m].operateur : ''; return { t: o || POINTS(n >= 5 ? 20 : 26) + '\n' + POINTS(n >= 5 ? 20 : 26), sz: o ? 15 : 12, b: !!o, al: 'center', ft: 'Times New Roman' }; })] });
    for (let i = 0; i < z.criteria.length;) {
      const cat = z.criteria[i].cat; let s = 1; while (i + s < z.criteria.length && z.criteria[i + s].cat === cat) s++;
      const annexe = /Incendie|Formation/i.test(cat), iso = f.sansBande && /Gaz/.test(cat);
      if (annexe && !f.sansBande) rows.push({ h: 270, c: [{ t: /Formation/i.test(cat) ? 'Formation Qualification' : 'Incendie', b: 1, sz: 18, span: 4 + n, fill: G }] });
      for (let k = 0; k < s; k++) {
        const c = z.criteria[i + k];
        rows.push({ h: 300, c: [{ t: !annexe && !k ? cat : '', b: 1, sz: cat === 'EPI' ? 16 : 18, al: 'center', vert: !annexe, fill: G, vm: s === 1 || iso ? 0 : k ? 2 : 1 }, { t: c.label, sz: 17, span: 2 }, { t: '/' + c.max, b: 1, sz: 18, al: 'center' },
          ...ms.map(m => { if (naDe(c, m)) return { fill: NA }; const v = eff[m] && eff[m][c.id]; return v === 'NA' ? { t: 'N.A', sz: 15, al: 'center' } : { t: v == null ? '' : String(v), sz: 18, al: 'center', ro: typeof v === 'number' && v < c.max }; })] });
      }
      i += s;
    }
    const somme = z.criteria.reduce((a, c) => a + c.max, 0), mx = m => z.criteria.reduce((a, c) => a + (naDe(c, m) ? 0 : c.max), 0), moy = rs.length ? (rs.reduce((a, r) => a + Number(r.pct || 0), 0) / rs.length).toFixed(2) : '';
    rows.push({ h: 380, c: [{ t: 'TOTAL', b: 1, sz: 19, al: 'center', span: 3 }, { t: String(somme), b: 1, sz: 18, al: 'center' }, ...ms.map(m => ({ t: (par[m] ? par[m].score : POINTS(7)) + '/' + (par[m] && par[m].max || mx(m)), b: 1, sz: 18, al: 'center' }))] });
    rows.push({ h: 400, c: [{ t: `Objectif = ${z.obj || 90}%`, b: 1, sz: 19, al: 'center', span: 2 }, { t: `Moy = ${moy || POINTS(14)} %`, b: 1, sz: 19, al: 'center', span: 2 }, ...ms.map(m => ({ t: (par[m] ? par[m].pct : POINTS(7)) + ' %', b: !!par[m], sz: 17, al: 'center' }))] });
    if (!f.sansObs) { const o = ms.map(m => { const p = getChecklistPlanifObsForMachine(m, d, par[m]); return p.length ? `${nomColonne(m)} : ${p.join(' • ')}` : ''; }).filter(Boolean); rows.push({ h: 1000, c: [{ t: 'Observations :', b: 1, u: 1, sz: 21, span: 4 + n, va: 'top', ft: 'Times New Roman', suite: o.length ? o : rs.length ? ['RAS'] : [POINTS(150), POINTS(150)] }] }); }
    if (f.visa2 === '') rows.push({ h: 900, c: [{ t: 'Visa animateur SST', b: 1, u: 1, sz: 21, span: 4 + n, va: 'top', ft: 'Times New Roman' }] });
    else { let g = 1, a = W[0]; while (g < W.length - 1 && a + W[g] / 2 < L / 2) a += W[g++]; rows.push({ h: 900, c: [{ t: 'Visa animateur SST', b: 1, u: 1, sz: 21, span: g, va: 'top', ft: 'Times New Roman' }, { t: f.visa2 || 'Visa responsable SST', b: 1, u: 1, sz: 21, span: 4 + n - g, va: 'top', ft: 'Times New Roman' }] }); }
    const l = (a, v, k) => `${a} : ${v || POINTS(k)}`, dt = l('Date', fmtFrDate(d), 30), po = l('Poste', prem('poste'), 28), ch = l('Chef d’équipe', prem('chef'), 40), an = l('Animateur SST', prem('animateur') || S.animateur, 44), at = l('Agent technique', ag === 'Agent Technique' ? '' : ag, 42);
    return { police: f.police || 'Arial', pages: [{ L, titre: ['Check-list de la tournée SST', `« ${f.t} »`, f.s], meta: [code, 'Version : ' + String(ver || '').replace(/^v/i, ''), `${f.dl || 'Date de màj'} : ${f.d}`, 'Page : 1/1'], champs: z.id === 'SILANE' ? [[dt, '', an], [po, '', '']] : z.id === 'DECHETS' ? [[dt, '', an], [ch, '', '']] : [[dt, '', an], [po, ch, at]], W, rows }] };
  }
function modelePalans(mois) {
    const m = mois || String(TODAY || '').slice(0, 7), de = {}, G = '8C8C8C', L = 15700, T = 'Times New Roman';
    PALANS_EQUIP.forEach(e => { de[e] = (db.palans || []).find(x => x.equip === e && String(x.date || '').startsWith(m)); });
    const grp = [PALANS_EQUIP.slice(0, 6), PALANS_EQUIP.slice(6)].filter(g => g.length);
    return { paysage: 1, police: T, pages: grp.map((g, k) => {
      const wM = g.length > 5 ? 1300 : 1500, wE = L - wM * g.length, e1 = Math.round(wE * .42), W = [e1, wE - e1, ...g.map(() => wM)], rs = g.map(e => de[e]).filter(Boolean), dates = [...new Set(rs.map(r => r.date))].sort();
      const rows = [{ h: 280, c: [{ t: 'Exigences', b: 1, sz: 21, al: 'center', span: 2, vm: 1 }, { t: 'Capacité et Zone', b: 1, sz: 20, al: 'center', span: g.length }] },
        { h: 260, c: [{ span: 2, vm: 2 }, ...g.map(e => ({ t: e.split('—')[0].trim(), b: 1, sz: 19, al: 'center' }))] }, { h: 420, c: [{ span: 2, vm: 2 }, ...g.map(e => ({ t: e.split('—').slice(1).join('—').trim(), b: 1, sz: 17, al: 'center' }))] },
        ...PALANS_CRITERIA.map((c, i) => ({ h: 272, c: [{ t: critItemLabel(c), sz: 19, span: 2 }, ...g.map(e => { const v = de[e] && de[e].scores ? de[e].scores[i] : null; return (PALANS_NA[e] || []).includes(i) ? { fill: G } : { t: v == null ? '' : v === 'NA' ? 'N.A' : String(v), sz: 19, al: 'center', ro: v === 0 || v === '0' }; })] })),
        { h: 300, c: [{ t: 'TOTAL=' + PALANS_CRITERIA.length, b: 1, sz: 20, al: 'center', span: 2 }, ...g.map(e => ({ t: (de[e] ? de[e].ok : '') + '/' + String(de[e] ? de[e].total : PALANS_CRITERIA.length - (PALANS_NA[e] || []).length).padStart(2, '0'), b: 1, sz: 19, al: 'center' }))] },
        { h: 360, c: [{ t: 'Objectif = 100%', b: 1, sz: 20, al: 'center' }, { t: `Moy = ${rs.length ? (rs.reduce((a, r) => a + Number(r.pct || 0), 0) / rs.length).toFixed(2) : POINTS(24)} %`, b: 1, sz: 19, al: 'center' }, ...g.map(e => ({ t: (de[e] ? de[e].pct : POINTS(8)) + ' %', sz: 19, al: 'center' }))] },
        { h: 800, c: [{ t: 'Visa animateur SST', b: 1, sz: 20, al: 'center', span: 2 + g.length, va: 'top' }] }];
      return { L, titre: ['Check-list de vérification des palans', '« Filière Energie »'], droit: 1, meta: ['PS-01/FC-10', 'Version : 06', 'Date de màj : 01/01/2027', `Page : ${k + 1}/${grp.length}`], champs: [['Date : ' + (dates.length ? dates.map(fmtFrDate).join(', ') : POINTS(40)), 'Animateur SST : ' + (S.animateur || POINTS(40)), 'Fréquence : Mensuelle'], ['Note : 1= conforme et 0= non-conforme', '', '']], W, rows };
    }) };
  }
/* Note sous le maximum : entourée en rouge, comme à la main, sur l'écran, le PDF et le Word. */
const ROND_ROUGE = 'iVBORw0KGgoAAAANSUhEUgAAAHgAAAB4CAMAAAAOusbgAAAAYFBMVEXcECDSDyCsDxTwDirUECAAAADQEB7ZECD+AAC3AADREB7OCBXQDR3PDh5/AADREB7QDh7QER3QDx7QDSDREB7QEB69AD3SBCfQDx7OFRnREB7QDx7RDx7RECDPESLUECDBM0JjAAAAIHRSTlPwXAoGuAD9/gID0g8rTAKzbjONKZZVBAusEHboxjMXkecXZ2oAAAa1SURBVHja5ZsLs6MqDIDj7uEhvqv2qe3//5cXtGpAfLWwO3fWmd0559TykRCSAAHIX3rg/wfm3fMHwZyH5zCciMavfsCcn9Ph5xuPIn6b8GHqC8x7uZ5xEFSZEA8qn4cQWXWvY45ecAvuG70l1Q9lloeKUx2r93bLDTtVLP8r8+zRQSxPD7+3Cs2dgRU2ChpqZ2I6FflTaccJWGHjapM6sB9ZsQsNO7BFxvZh3+ws2DHWG2AlbXaAOqATif4CnHJye9GD2B79E5N1twbr4ubsA2yHpvm60CvgkDyvVu4wd/UfZ281xdrUghU1JxYtK8qjkc4qKcoyLoukzk/Zg9rgjN07rR0DhyStZo3J5sUrb3+bL1+KuhIWNrv+WiTDEveSwQwrXu2l04YMSNKHyidUsalrOyxfzbynEC8NNCxwC8FMa7nWUe+0uSVSqubDJKOzbyULMoOdaw4vo69CfbBiLZ23is3Zx1hCor1gydWVxpjCbod79YKJXiLDHm5TELIvy0mVhzUmoZ0MtvHVvsjofS+2NzxC6hk53AaHJNa+BqLsGjuSqZDoqne9nZNhpquLZs+sSskhbN95cse9Z7Sc2TbMctaM6R73kxRWqkhTNxNPsxkw+1qBPgujz1LnSPcELDP1BjODxjOhsM/BfeqOMBlygwz6AN/QJFTckBBHZGo4T9AD8NUZ1yQz8VsbZtC4Ne7il1zVXowUCHeyAJYzCSu6/nx87SZDYywy4NdOqH/V91xl2zlbsGxAHr7FE+8c8u/BkoTcAsMhEoGRZTFpgy64JE2jafiY4Baw8tFT3+7fGpbVYFkwiQNWgYUbeU1lS5FTE6xMf+pZ7Epg5f2f1CbyBK6mjl3dCaxPFmnYBpgTZAS05A7BnGtND2QYupVjgUNCXIp8HyMeOw1tjxI3ngTWRWbiokmMTcu1wMYoDxEA5ppO3AqsRJ584qjrQeJsrgyH5GkgmcBjzMnlMX5SudZ0Z16TBbW9Xb/ByXwQnEqMTOidA3Xg8+Q92OPiYas2JWMuMvgQMMfAg6Y1u5b+ehxjTp7TRMv9gFEq0kfcHoxSgJZw92DNeutONOj6E4x/pRcfYNmmQDo9v8HnydpZ44WLo/3binqJK7+2pcuWjWOMu9PrwYPEAVLqZNXTAAR+JA5JO5nRTYnc++oJnPgBI9/FaDSCo8nWY+9g+hjAHIEtS3dHYJT/xBOY/lFw+c+BJ1VP+wD+jAul9c+/Pp2wA6l9OZDC4kBwqufNZSZTJjC6TBwkTr6CRG4JEvPQ4UHiyhoWa7+5nm5G9zER0NbGpZ/UBy2fklFi7c+1n2QvNleqYCrCU3qbm4MJ87TXi6qnCXtFKwmc9vpwmikeyzsCp8iT+pjJ2iq4RGBtbSNC7lPTw3yF2TqStTz0uFisjIX5H9uKGHa6YOZZKL3x1O1OBIr3fUxc2G46uXVe2jia203K4KkfkXmKDzpiA6zvdTqdUZoym9leZkhKtIvvcIstxTuKKLMCy1xzatiaSaOtLLDuFrDElX3p++8o9IFtF0xtDLixLx6iM1J59JRazyQK5tyLaCc7WqyHhRMTeRYYOd7t0Q8cAHuYeOuY+7CTbnGLpf3cSb2XAzpa/Dow64eLcFo64lMy41NIiL4jyzWZdqh5C5fBRFO2iL47xr1ph+/JyjGuUjZzRObk1w8+uD6tHVx3O0/4qF58fGQekQiwDM1GjYCMnQ3TiwQ+yYRkDhNrJQI0Mh0SzNMUrZyB5eSjcoxaL7yZzxBLAUqhfYdlMmdID4obVpulL7B1zC17EZAD+laZYqvXZFn3wMFmFwaZZfFetMJGJ2Zyo31lVdGsvImeLnvQCvs0CxsX9vzBPhfmhWTBZaOOOVUfPnPYx10onZvJrEpvT6qOmVtrB3hfZBa/HubX6NKyd7FYcF60x2iTl0OJXshTVSyYyh/fXXkG2awymC0Xk8DyjljGbHXMQXKzaKi9Z5Z6ZPi5LToBWHECub0g9CGuqh40juTzLIokf4mFgtBXerwgdO72jBJYvR7W9pYI1jwPrHq+X6eVol/GVj88/fq06LcrnG2v7KMyZ1Fs+HjYdvdwvLBbanmr5G5PKXtyCC2x+Xm7ih72xDhSZ7uL91kTnMmOdciu6wryX/ESbPu6wuDeiKsLGso3XdqF+TqauKjqW1dhSZxeSVH8OM+EXr4+Xkm53osLOVArCwcSi85ewrjOX1nzoI+3rE1WBUkHJUfuPx28djSGpt/81pZl+xwvHoUHS97gg4tdBkJWs39w1Qs+3kN6h0X+71ym+/L5D2DCTW1LohS4AAAAAElFTkSuQmCC';
function feuilleHtml(o) {
    if (!o) return '<p>Feuille introuvable.</p>';
    const px = x => (x / 15).toFixed(1), logo = logoSrc(), br = t => escXml(t).replace(/\n/g, '<br>');
    const cel = (c, w, rs) => `<td${c.span > 1 ? ` colspan="${c.span}"` : ''}${rs > 1 ? ` rowspan="${rs}"` : ''} style="text-align:${c.al || 'left'};vertical-align:${c.va || 'middle'};font-size:${(c.sz || 18) / 2}pt;${c.b ? 'font-weight:700;' : ''}${c.fill ? `background:#${c.fill};` : ''}${c.ft ? `font-family:'${c.ft}',serif;` : ''}"><div${c.vert ? ' class="v"' : ''}${c.u ? ' style="text-decoration:underline"' : ''}>${c.ro ? `<span class="ro">${br(c.t)}</span>` : br(c.t || '')}</div>${(c.suite || []).map(x => `<div class="s">${escXml(x)}</div>`).join('')}</td>`;
    const table = (W, rows) => `<table style="width:${px(W.reduce((a, b) => a + b, 0))}px"><colgroup>${W.map(w => `<col style="width:${px(w)}px">`).join('')}</colgroup>${rows.map((r, i) => { let g = 0; return `<tr style="height:${px(r.h || 300)}px">${r.c.map(c => { const at = g, s = c.span || 1; g += s; if (c.vm === 2) return ''; let n = 1; if (c.vm === 1) for (let k = i + 1; k < rows.length; k++) { let q = 0; const x = rows[k].c.find(y => { const ok = q === at; q += y.span || 1; return ok; }); if (!x || x.vm !== 2) break; n++; } return cel(c, 0, n); }).join('')}</tr>`; }).join('')}</table>`;
    return `<div class="fo"><style media="print">@page{size:A4 ${o.paysage ? 'landscape' : 'portrait'};margin:0}</style><style>.fo{color:#000;background:#fff;font-family:${o.police},sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}.fo .p{width:${o.paysage ? 1047 : 718}px;margin:0 auto;padding:${o.paysage ? '26px 0 0' : '28px 0 0'};break-after:page}.fo .p:last-child{break-after:auto}.fo table{border-collapse:collapse;table-layout:fixed;margin:0;float:none}.fo td{border:1px solid #000;padding:1px 4px;line-height:1.15;overflow:hidden;color:#000}.fo .v{writing-mode:vertical-rl;transform:rotate(180deg);margin:0 auto;white-space:nowrap}.fo .h td{border-width:2px}.fo .ro{display:inline-block;box-sizing:border-box;width:18px;height:18px;line-height:14.5px;margin:-2px 0;border:1.8px solid #d0101f;border-radius:50%;text-align:center;vertical-align:middle}.fo .c td{border:0;font:700 10pt 'Times New Roman',serif;padding:2px 0;white-space:nowrap;text-align:left!important}.fo .s{font:400 8pt Arial,sans-serif;margin-top:5px;text-decoration:none}.fo .h img{max-width:140px;max-height:58px}</style>${o.pages.map(p => { const H = p.L / 15; return `<div class="p"><table class="h" style="width:${H}px"><tr><td style="width:21%;text-align:center">${logo ? `<img src="${logo}" alt="imacab">` : '<b>imacab</b>'}</td><td style="text-align:center">${p.titre.filter(Boolean).map((t, i) => `<div style="font-weight:700;font-size:${i ? 13 : 17}pt;${i && !p.droit ? 'font-style:italic;' : ''}font-family:${p.droit ? "'Times New Roman',serif" : 'Arial,sans-serif'}">${escXml(t)}</div>`).join('')}</td><td style="width:25%;font:10.5pt 'Times New Roman',serif">${p.meta.map(escXml).join('<br>')}</td></tr></table><table class="c" style="width:${H}px;margin:10px 0 8px">${p.champs.map(r => `<tr>${r.map((x, i) => `<td style="width:${[30, 34, 36][i]}%">${escXml(x)}</td>`).join('')}</tr>`).join('')}</table>${table(p.W, p.rows)}</div>`; }).join('')}</div>`;
  }
function feuilleDocx(o) {
    if (!o) throw new Error('Feuille introuvable');
    const logo = typeof OFFICIAL_MEDIA_B64 !== 'undefined' && OFFICIAL_MEDIA_B64.logo;
    const run = (t, c) => `<w:r><w:rPr><w:rFonts w:ascii="${c.ft || o.police}" w:hAnsi="${c.ft || o.police}" w:cs="${c.ft || o.police}"/>${c.b ? '<w:b/>' : ''}${c.i ? '<w:i/>' : ''}<w:color w:val="000000"/><w:sz w:val="${c.sz || 18}"/><w:szCs w:val="${c.sz || 18}"/>${c.u ? '<w:u w:val="single"/>' : ''}</w:rPr><w:t xml:space="preserve">${escXml(t)}</w:t></w:r>`;
    let nRond = 0; // image ancrée derrière le chiffre : lisible dans Word, LibreOffice et sur téléphone
    const rond = () => { const n = ++nRond, e = 176000; return `<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="${n}" behindDoc="1" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="column"><wp:align>center</wp:align></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>-16000</wp:posOffset></wp:positionV><wp:extent cx="${e}" cy="${e}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="${600 + n}" name="Note ${n}" descr="Note sous le maximum"/><wp:cNvGraphicFramePr/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${600 + n}" name="rond"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId8"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${e}" cy="${e}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>`; };
    const para = (t, c) => `<w:p><w:pPr><w:spacing w:before="${c.av || 0}" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="${c.al || 'left'}"/></w:pPr>${c.ro ? rond() : ''}${t ? run(t, c) : `<w:r><w:rPr><w:sz w:val="${c.sz || 12}"/></w:rPr></w:r>`}</w:p>`;
    const cel = (c, w) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${c.span > 1 ? `<w:gridSpan w:val="${c.span}"/>` : ''}${c.vm ? `<w:vMerge${c.vm === 1 ? ' w:val="restart"' : ''}/>` : ''}${c.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${c.fill}"/>` : ''}${c.vert ? '<w:textDirection w:val="btLr"/>' : ''}<w:vAlign w:val="${c.va || 'center'}"/></w:tcPr>${c.xml || (Array.isArray(c.t) ? c.t.map(x => para(x.t, x)).join('') : String(c.t || '').split('\n').map(t => para(t, c)).join(''))}${(c.suite || []).map(x => para(x, { sz: 16, av: 80, ft: 'Arial' })).join('')}</w:tc>`;
    const table = (W, rows, ep) => `<w:tbl><w:tblPr><w:tblW w:w="${W.reduce((a, b) => a + b, 0)}" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(b => `<w:${b} w:val="${ep ? 'single' : 'nil'}" w:sz="${ep || 0}" w:space="0" w:color="000000"/>`).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="60" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${W.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${rows.map(r => { let g = 0; return `<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${r.h || 300}" w:hRule="atLeast"/></w:trPr>${r.c.map(c => { const s = c.span || 1, w = W.slice(g, g + s).reduce((a, b) => a + b, 0); g += s; return cel(c, w); }).join('')}</w:tr>`; }).join('')}</w:tbl>`;
    const fin = (x = '') => `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="120" w:lineRule="exact"/></w:pPr>${x}</w:p>`;
    const corps = o.pages.map((p, k) => { const a = Math.round(p.L * .21), b = Math.round(p.L * .25), T = 'Times New Roman';
      return table([a, p.L - a - b, b], [{ h: 1000, c: [logo ? { xml: `<w:p><w:pPr><w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/></w:pPr><w:r>${makeInlinePngXml('rId9', 401 + k, 'imacab', 1260000, 419000)}</w:r></w:p>` } : { t: 'imacab', b: 1, al: 'center' }, { t: p.titre.filter(Boolean).map((t, i) => ({ t, b: 1, i: i && !p.droit, sz: i ? 26 : 34, al: 'center', ft: p.droit ? T : 'Arial' })) }, { t: p.meta.join('\n'), sz: 21, ft: T }] }], 12) + fin() + table([Math.round(p.L * .30), Math.round(p.L * .34), p.L - Math.round(p.L * .30) - Math.round(p.L * .34)], p.champs.map(r => ({ h: 280, c: r.map(t => ({ t, b: 1, sz: 20, ft: T })) })), 0) + fin() + table(p.W, p.rows, 4) + (k < o.pages.length - 1 ? fin('<w:r><w:br w:type="page"/></w:r>') : fin()); }).join('');
    const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${corps}<w:sectPr><w:pgSz ${o.paysage ? 'w:w="16838" w:h="11906" w:orient="landscape"' : 'w:w="11906" w:h="16838"'}/><w:pgMar w:top="420" w:right="560" w:bottom="300" w:left="560" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/';
    const fs = [{ name: '[Content_Types].xml', content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>` },
      { name: '_rels/.rels', content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>` },
      { name: 'word/document.xml', content: doc }, { name: 'word/_rels/document.xml.rels', content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${P}relationships">${logo ? `<Relationship Id="rId9" Type="${R}/image" Target="media/logo.png"/>` : ''}${nRond ? `<Relationship Id="rId8" Type="${R}/image" Target="media/rond.png"/>` : ''}</Relationships>` }];
    if (nRond) fs.push({ name: 'word/media/rond.png', bytes: b64ToUint8(ROND_ROUGE) });
    if (logo) fs.push({ name: 'word/media/logo.png', bytes: b64ToUint8(logo) });
    return buildZip(fs, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  }
const buildOfficialZoneChecklistHtml = rec => feuilleHtml(modeleChecklist(rec)), buildTourneeZoneDocxBlob = rec => feuilleDocx(modeleChecklist(rec)), buildPalansChecklistHtml = mois => feuilleHtml(modelePalans(mois)), buildPalansDocxBlob = mois => feuilleDocx(modelePalans(mois));

function normPlainTxt(t) {
    return (t || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/rubanneuse/g, 'rubaneuse')
      .replace(/sparck/g, 'spark')
      .replace(/interupteur/g, 'interrupteur');
  }

/* Critère d'un palan → élément défectueux correspondant. */
const PALAN_ELEMENT = l => { const t = normPlainTxt(l), r = [[/arret d ?.?urgence/, "Arrêt d'urgence"], [/cable d.?.?alimentation de la boite/, "Câble d'alimentation de la boîte à commande"], [/maintien de la boite/, 'Câble ou chaîne de maintien de la boîte à commande'], [/boite a commande/, 'Boîte à commande'], [/crochets de manutention/, 'Crochets de manutention'], [/chaine de manutention/, 'Chaîne de manutention'], [/anneaux/, 'Anneaux de manutention'], [/crochet de levage/, 'Crochet de levage'], [/linguet/, 'Linguet de sécurité'], [/poulie/, 'Support de la poulie de renvoi'], [/bac a chaine/, 'Bac à chaîne'], [/chaine de levage/, 'Chaîne de levage'], [/cable de levage/, 'Câble de levage'], [/moteur/, 'Moteur'], [/freinage/, 'Système de freinage'], [/cable d.?.?alimentation/, "Câble d'alimentation"], [/potence/, 'Potence du palan'], [/fer de roulement/, 'Fer de roulement'], [/chariot/, 'Chariot de déplacement']].find(([x]) => x.test(t)); return r ? r[1] : l; };
/* Un écart de palan touche seulement son critère. Sans critère noté, il touche ceux du même élément (hors huile et bruit, mineurs). */
const estPalan = l => PALANS_CRITERIA.some(c => critItemLabel(c) === l);
function ecartPalan(ec, l) {
    const el = PALAN_ELEMENT(ec.emplacement || ''), meme = el === PALAN_ELEMENT(l);
    if (ec.critere && (PALAN_ELEMENT(ec.critere) === el || ec.critere === ec.emplacement || !PALANS_EMPLACEMENTS.includes(el))) return ec.critere === l;
    return ec.emplacement === l || (meme && (/huile|bruit/i.test(l) ? /huile|bruit|moteur/i.test(ec.emplacement || '') : !/huile|bruit/i.test(ec.emplacement || '')));
  }
/* Vrai si l'on sait exactement quel critère est touché. */
const palanSur = (ec, l) => ec.critere === l || ec.emplacement === l || PALANS_CRITERIA.map(critItemLabel).filter(x => ecartPalan(ec, x)).length === 1;
function ecartMatchesChecklistItem(ec, itemLabel) {
    if (ec.critCat === 'Palan / Levage' && estPalan(itemLabel)) return ecartPalan(ec, itemLabel);
    /* Organe choisi dans la liste de la zone : il ne touche que sa propre ligne. */
    const n0 = normPlainTxt(itemLabel), e0 = normPlainTxt(ec.emplacement || '').trim();
    if (e0 && ORGANES_ZONES.some(z => { const l = z.items.map(x => normPlainTxt(critItemLabel(x)).trim()); return l.includes(n0.trim()) && l.includes(e0); })) return n0.trim() === e0;
    const lbl = normPlainTxt(itemLabel);
    const specificTxt = normPlainTxt([ec.emplacement, ec.desc].filter(Boolean).join(' ; '));
    const full = specificTxt || normPlainTxt(ec.organe || '');
    if (!full) return false;

    const lblNums = (lbl.match(/\b\d+\b/g) || []).map(Number);
    const lblHasGauche = /\bgauche\b/.test(lbl);
    const lblHasDroit = /\bdroite?\b/.test(lbl);
    const lblHasCmd = /\bcommande\b/.test(lbl);

    const clauses = full.split(/[&,;+]+|\bet\b/).map(c => c.trim()).filter(Boolean);

    const KEYWORDS = [
      ["arret d'urgence", "arret urgence", "au "],
      ['interrupteur', 'fin de course'],
      ['derouleur'],
      ['enrouleur'],
      ['spark'],
      ['porte', 'capot', 'carter'],
      ['pupitre', 'commande', 'boite a commande'],
      ['crochet', 'linguet'],
      ['cable', 'chaine'],
      ['poulie', 'tambour'],
      ['frein']
    ];

    const LOCATIONS = ['soleil', 'rubaneuse', 'derouleur', 'enrouleur', 'chenille', 'accumulateur', 'spark', 'porte', 'machine', 'wtm', 'h1', 'h2', 'h3'];

    for (const cl of clauses) {
      const clNums = [];
      const slashMatches = cl.match(/\b(\d+)\s*\/\s*(\d+)\b/g) || [];
      slashMatches.forEach(sm => {
        const parts = sm.split('/').map(x => Number(x.trim()));
        clNums.push(...parts);
      });
      (cl.match(/\b\d+\b/g) || []).forEach(n => {
        const num = Number(n);
        if (!clNums.includes(num)) clNums.push(num);
      });

      let kwHit = false;
      for (const grp of KEYWORDS) {
        if (grp.some(k => lbl.includes(k)) && grp.some(k => cl.includes(k))) {
          kwHit = true;
          break;
        }
      }
      if (!kwHit) continue;

      // 1. Type alignment (interrupteur vs arret d'urgence)
      if (lbl.includes('interrupteur') && !cl.includes('interrupteur')) continue;
      if (lbl.includes("arret d'urgence") && !cl.includes('arret') && !cl.includes('au')) continue;

      // 2. Commande alignment (commande derouleur 1 != derouleur 1 cote gauche)
      const clHasCmd = /\bcommande\b/.test(cl) || /\bpupitre\b/.test(cl);
      if (lblHasCmd !== clHasCmd) continue;

      // 3. Side alignment (gauche vs droit)
      const clHasGauche = /\bgauche\b/.test(cl);
      const clHasDroit = /\bdroite?\b/.test(cl);
      if (lblHasGauche && !clHasGauche) continue;
      if (lblHasDroit && !clHasDroit) continue;
      if (clHasGauche && !clHasDroit && !lblHasGauche) continue;
      if (clHasDroit && !clHasGauche && !lblHasDroit) continue;

      // 4. Specific sub-location alignment
      let locMismatch = false;
      for (const loc of LOCATIONS) {
        if (lbl.includes(loc) && !cl.includes(loc)) {
          locMismatch = true;
          break;
        }
      }
      if (locMismatch) continue;

      // 5. Number alignment
      if (lblNums.length) {
        if (!clNums.length || !lblNums.some(n => clNums.includes(n))) continue;
      }
      return true;
    }
    return false;
  }

function classifyNcTypologie(ec) {
    const txt = [ec.critCat, ec.organe, ec.desc, ec.risque, ec.cause].join(' ').toLowerCase();
    if (/non port.*epi|sans epi|ne porte pas/i.test(txt)) return 'rt-epi-non';
    if (/epi non adapt|epi inadapt/i.test(txt)) return 'rt-epi-inad';
    if (/manque.*epi/i.test(txt)) return 'rt-epi-manq';
    if (/manque.*formation/i.test(txt)) return 'rt-form-manq';
    if (/manque.*consigne|manque.*standard/i.test(txt)) return 'rt-cons-manq';
    if (/non[- ]respect.*consigne|non[- ]respect.*standard/i.test(txt)) return 'rt-cons-non';
    if (/manque.*mat[ée]riel|manque.*outil|manque.*[ée]quipement|absence.*bac/i.test(txt)) return 'rt-mat-manq';
    if (/non adapt[ée].*mat[ée]riel|outil.*non adapt[ée]/i.test(txt)) return 'rt-mat-inad';
    // Strict 5S in FO-21 Typologie: traçage au sol, rangement, nettoyage, propreté, fuite d'huile/rétention, déchets
    if (/tra[çc]age|rangement|propret[ée]|nettoyage|fuite|huile|r[ée]tention|d[ée]chet|sol encombr/i.test(txt)) return 'rt-5s';
    // Equipment / barrier / garde-corps / AU / interrupteur / câble / prise / palan / carter damaged or non-operational ->Matériel non opérationnel ou endommagé
    return 'rt-mat-end';
  }

function getFo21ActionEtat(ec) {
    // Trois états seulement : soldé, planifié (un N° de bon existe), attente bon.
    if (ec.statut === 'Réalisé' || ec.statut === 'Soldé') return 'Soldé';
    return /\d{3,}/.test(String(ec.bon || '')) ? 'Planifié' : 'Attente bon';
  }

function getFo21ActionSource(ec) {
    const enq = findLinkedEnqueteForEcart(ec);
    if (enq && (enq.type === 'Incident' || enq.type === 'Presque accident')) return 'Événement indésirable';
    if (enq && enq.type === 'Réclamation') return 'Réclamation';
    return 'Tournée SST';
  }

function getFo21MajActionsForReport(r) {
    if (r && Array.isArray(r.lignes)) return r.lignes; // rapport compté par organe : ses lignes sont enregistrées avec lui
    const d = (r && r.date) || TODAY;
    const tRows = (db.tournees || []).filter(t => t.date === d);
    const ecRows = (db.ecarts || []).filter(e => e.date === d && inferActionNature(e) !== 'Amélioration');
    const allEcarts = (db.ecarts || []).filter(e => inferActionNature(e) !== 'Amélioration');
    const dayNcs = [];
    const seenMachCat = new Set();
    tRows.forEach(tr => {
      const z = findZoneForTournee(tr);
      if (!z) return;
      const eff = getEffectiveTourneeScores(tr).scores;
      z.criteria.forEach(c => {
        const val = eff[c.id];
        if (val === 'NA' || val === undefined) return;
        if (Number(val) < c.max) {
          const cat = matchCritCat(c.label);
          const proTxt = buildProHseActionFromCrit(c.label, tr.obs);
          seenMachCat.add(normMach(tr.machine) + '|' + cat);
          const linked = ecRows.find(e => normMach(e.machine) === normMach(tr.machine) && e.critCat === cat)
            || allEcarts.find(e => normMach(e.machine) === normMach(tr.machine) && e.critCat === cat && e.statut !== 'Réalisé')
            // Pas d'écart correctif : le point perdu vient d'une amélioration encore ouverte.
            || (db.ecarts || []).find(e => normMach(e.machine) === normMach(tr.machine) && e.critCat === cat && e.statut !== 'Réalisé');
          const effGrav = (cat === 'Traçage / 5S' || cat === 'Fuites / Propreté')
            ? 'MIN'
            : inferGravite(cat, linked && inferActionNature(linked) !== 'Amélioration' ? (linked.organe || c.label) : c.label);
          if (effGrav === 'MAJ') {
            dayNcs.push({
              machine: tr.machine,
              action: linked ? (linked.action || linked.desc) : proTxt.action,
              desc: linked ? linked.desc : proTxt.desc,
              bon: linked ? linked.bon : '',
              resp: linked ? linked.resp : 'À affecter (Maintenance)',
              statut: linked ? linked.statut : 'Attente Bon',
              nature: linked && inferActionNature(linked) === 'Amélioration' ? 'Amélioration' : 'Corrective',
              datePrevue: linked ? linked.datePrevue : '',
              source: linked ? linked.source : 'Tournée SST'
            });
          }
        }
      });
    });
    ecRows.forEach(ec => {
      const key = normMach(ec.machine) + '|' + (ec.critCat || 'Autre');
      if (!seenMachCat.has(key)) {
        seenMachCat.add(key);
        if (inferGravite(ec.critCat, ec.organe || ec.desc) === 'MAJ') dayNcs.push(ec);
      }
    });
    const seenKeys = new Set();
    const res = dayNcs.filter(ec => {
      const k = normMach(ec.machine) + '|' + String(ec.bon || '').trim() + '|' + String(ec.action || ec.desc || '').trim().toLowerCase();
      if (seenKeys.has(k)) return false;
      seenKeys.add(k);
      return true;
    });
    if (res.length) return res;
    if (r && Array.isArray(r.actionsMajeures) && r.actionsMajeures.length) return r.actionsMajeures;
    return [];
  }

function buildWhatsAppEcartMessage(ec) {
    if (!ec) return '';
    const isReal = ec.statut === 'Réalisé';
    const grav = ec.gravite || inferGravite(ec.critCat, ec.organe);
    const line1 = isReal ? '*Écart résolu*' : `*Écart SST détecté [${grav}]*`;

    const mach = String(ec.machine || 'Machine').trim();
    const machEsc = mach.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const machParenRx = new RegExp('\\s*\\(' + machEsc + '\\)', 'ig');

    const lieu = grand(lierOrgane(String(ec.emplacement || '').replace(machParenRx, '').trim())), org = String(ec.organe || '').trim();
    // Composant complet : l'organe est ajouté seulement si l'emplacement ne le dit pas déjà.
    const comp = org && org !== ec.critCat && lieu && !normPlainTxt(lieu).includes(normPlainTxt(org).split(' ')[0]) ? `${org} (${lieu})` : lieu || (org !== ec.critCat ? org : '');
    const line2 = `*Machine :* ${mach}` + (comp && normMach(comp) !== normMach(mach) ? `\n*Composant :* ${comp}` : '');

    // Expand abbreviations (AU ->Arrêt d'urgence, HS ->hors service) in Constat
    const expandTerms = s =>String(s || '')
      .replace(machParenRx, '')
      .replace(/\bA\.?U\.?\s+(commande\s+)/gi, "Arrêt d'urgence de la $1")
      .replace(/\bA\.?U\.?\b/g, "Arrêt d'urgence")
      .replace(/\bHS\b/g, 'hors service')
      .replace(/\s{2,}/g, ' ')
      .trim()
      .replace(/\.$/, '');

    let constatRaw = expandTerms(ec.desc && !/^(exposition|risque)/i.test(ec.desc) ? ec.desc : lignesTxt(strictTxt(ec.cause, 'cause')).join(' ; ') || ec.desc || ec.organe || ec.critCat || 'Écart SST');
    if (constatRaw) {
      constatRaw = constatRaw.charAt(0).toUpperCase() + constatRaw.slice(1);
    }
    const line3 = `*Constat :* ${constatRaw}`;

    let line4 = '*Statut :* Attente Bon ';
    if (isReal) {
      line4 = `*Statut :* ${ec.sansBon ? 'Clôturé sans bon' : 'Soldé'} le ${fmtFrDate(ec.dateReal || TODAY)}`;
    } else if (ec.bon && String(ec.bon).trim()) {
      line4 = `*Statut :* Planifié (Bon N° ${String(ec.bon).trim()}) `;
    } else if (ec.statut === 'Planifié') line4 = '*Statut :* Planifié';
    return [line1, line2, line3, line4].join('\n');
  }

function crc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      crc ^= bytes[i];
      for (let j = 0; j < 8; j++) crc = (crc >>>1) ^ (crc & 1 ? 0xEDB88320 : 0);
    }
    return (crc ^ 0xFFFFFFFF) >>>0;
  }

function u16(v) { return [v & 0xff, (v >>>8) & 0xff]; }

function u32(v) { return [v & 0xff, (v >>>8) & 0xff, (v >>>16) & 0xff, (v >>>24) & 0xff]; }

function escXml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }

function colName(idx) {
    let s = ''; idx++;
    while (idx >0) { const m = (idx - 1) % 26; s = String.fromCharCode(65 + m) + s; idx = Math.floor((idx - 1) / 26); }
    return s;
  }

function buildSheetXml(rows) {
    const body = rows.map((r, ri) => {
      const cells = r.map((val, ci) => {
        const ref = colName(ci) + (ri + 1);
        const st = ri === 0 ? ' s="1"' : '';
        if (typeof val === 'number' && !isNaN(val)) {
          return `<c r="${ref}"${st}><v>${val}</v></c>`;
        }
        return `<c r="${ref}" t="inlineStr"${st}><is><t>${escXml(val)}</t></is></c>`;
      }).join('');
      return `<row r="${ri + 1}">${cells}</row>`;
    }).join('');
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${body}</sheetData></worksheet>`;
  }

function buildZip(files, mime) {/*tel*/files=files.map(f=>typeof f.content==='string'?Object.assign({},f,{content:f.content.split('__TEL_DIRECT__').join(escXml(S.telDirect||'—'))}):f);
    const enc = new TextEncoder();
    const parts = [], central = [];
    let offset = 0;
    files.forEach(f => {
      const nameB = enc.encode(f.name);
      const dataB = f.bytes ? f.bytes : enc.encode(f.content);
      const crc = crc32(dataB);
      const lh = new Uint8Array([
        0x50,0x4b,0x03,0x04, 20,0, 0,0, 0,0, 0,0, 0,0,
        ...u32(crc), ...u32(dataB.length), ...u32(dataB.length),
        ...u16(nameB.length), 0,0
      ]);
      parts.push(lh, nameB, dataB);
      const ch = new Uint8Array([
        0x50,0x4b,0x01,0x02, 20,0, 20,0, 0,0, 0,0, 0,0, 0,0,
        ...u32(crc), ...u32(dataB.length), ...u32(dataB.length),
        ...u16(nameB.length), 0,0, 0,0, 0,0, 0,0, 0,0,0,0, ...u32(offset)
      ]);
      central.push(ch, nameB);
      offset += lh.length + nameB.length + dataB.length;
    });
    const cdSize = central.reduce((s, a) =>s + a.length, 0);
    const eocd = new Uint8Array([
      0x50,0x4b,0x05,0x06, 0,0, 0,0,
      ...u16(files.length), ...u16(files.length),
      ...u32(cdSize), ...u32(offset), 0,0
    ]);
    const total = offset + cdSize + eocd.length;
    const out = new Uint8Array(total);
    let pos = 0;
    [...parts, ...central, eocd].forEach(a => { out.set(a, pos); pos += a.length; });
    return new Blob([out], { type: mime || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

const IMACAB_SMART_CATS = [
    { id: 'all', label: 'Tous' },
    { id: 'secu', label: 'Organes sécu.' },
    { id: 'elec', label: 'Électricité' },
    { id: 'levage', label: 'Levage' },
    { id: 'chimique', label: 'Chimique' },
    { id: '5s', label: '5S / Ordre' },
    { id: 'therm', label: 'Thermique' }
  ];

const IMACAB_SMART_STATES = [
    { id: 'default', label: 'Par défaut' },
    { id: 'absent', label: 'Absent' },
    { id: 'endommage', label: 'Endommagé / Cassé' },
    { id: 'hs', label: 'Non fonctionnel' },
    { id: 'shunte', label: 'Shunté' },
    { id: 'malfixe', label: 'Mal fixé / Ouvert' },
    { id: 'bricolage', label: 'Bricolage / NC' },
    { id: 'usure', label: 'Usure / Fuite' },
    { id: 'fumee_feu', label: '🔥 Fumée / Feu' },
    { id: 'porte_ouverte', label: '🚪 Porte ouverte' },
    { id: 'cable_denude', label: '⚡ Câble dénudé' },
    { id: 'plastron_absent', label: 'Plastron absent' },
    { id: 'surchauffe', label: '🌡️ Surchauffe' },
    { id: 'humidite_poussiere', label: 'Humidité / Poussière' },
    { id: 'signal_co2', label: 'Signal / CO₂' },
    { id: 'non_raccorde', label: 'Terre non raccordée' },
    { id: 'cosse_cassee', label: 'Cosse cassée' },
    { id: 'isolation_talf', label: 'Isolation HT' },
    { id: 'carter_absent', label: 'Carter absent' },
    { id: 'calorifugeage', label: 'Calorifugeage' },
    { id: 'signal_absente', label: 'Signal absente' },
    { id: 'ferraille_sol', label: 'Ferraille au sol' },
    { id: 'arete_vive', label: 'Arête vive' },
    { id: 'plaque_relevee', label: 'Plaque relevée' }
  ];

const SST_TEMPLATES = {
    au: {
      cat: 'secu', label: "Arrêt d'urgence", subject: "Arrêt d'urgence",
      keywords: 'au arret urgence bouton coup poing non fonctionnel hs arrete ديرجونس طوارئ',
      canal: 'Agent Technique', critCat: 'Organes de sécurité',
      desc: "Exposition des opérateurs à un risque d'accident grave (impossibilité d'arrêt rapide en cas de coincement / écrasement) lors des interventions sur la machine.",
      cause: "Arrêt d'urgence non fonctionnel / endommagé.",
      action: "Réparer / remplacer l'arrêt d'urgence et tester son fonctionnement.",
      variants: {
        absent: { cause: "Absence du bouton d'arrêt d'urgence au poste de travail.", action: "Installer un bouton d'arrêt d'urgence conforme et tester son fonctionnement." },
        endommage: { cause: "Bouton d'arrêt d'urgence endommagé / cassé.", action: "Remplacer le bouton d'arrêt d'urgence et vérifier la coupure machine." },
        hs: { cause: "Arrêt d'urgence non fonctionnel (ne coupe pas la machine).", action: "Réparer le circuit / remplacer l'arrêt d'urgence et effectuer un test d'arrêt." },
        shunte: { cause: "Circuit de l'arrêt d'urgence shunté / neutralisé.", action: "Supprimer immédiatement le shunt et rétablir le fonctionnement normal de l'arrêt d'urgence." },
        malfixe: { cause: "Boîtier d'arrêt d'urgence mal fixé / desserré.", action: "Refixer solidement le boîtier d'arrêt d'urgence et vérifier le câblage." },
        bricolage: { cause: "Arrêt d'urgence réparé de manière non conforme (bricolage).", action: "Supprimer le bricolage et installer un arrêt d'urgence industriel conforme." },
        usure: { cause: "Bouton d'arrêt d'urgence grippé / usé (retour difficile).", action: "Remplacer l'arrêt d'urgence usé et vérifier la fluidité de déclenchement." }
      }
    },
    interr: {
      cat: 'secu', label: 'Interrupteur de sécurité', subject: "Interrupteur de sécurité",
      keywords: 'inter interr interrupteur fin course capot porte shunt contact securite سويتش',
      canal: 'Agent Technique', critCat: 'Organes de sécurité',
      desc: "Exposition des opérateurs à un risque grave d'entraînement, de happement et d'écrasement par les parties tournantes de la machine.",
      cause: "Interrupteur de sécurité de porte défaillant.\n- Absence de coupure automatique de la rotation lors de l'ouverture de la porte de protection.",
      action: "Réparer / remplacer l'interrupteur de sécurité de la porte et tester l'arrêt automatique à l'ouverture.",
      variants: {
        absent: { cause: "Absence d'interrupteur de sécurité sur la porte / le capot.", action: "Installer un interrupteur de sécurité conforme et tester l'asservissement." },
        endommage: { cause: "Interrupteur de sécurité (fin de course) cassé / endommagé.", action: "Remplacer l'interrupteur de sécurité et vérifier l'arrêt à l'ouverture." },
        hs: { cause: "Interrupteur de sécurité non fonctionnel (n'arrête pas la machine à l'ouverture).", action: "Réparer / remplacer l'interrupteur de sécurité et réaliser un test fonctionnel." },
        shunte: { cause: "Interrupteur de sécurité shunté / contourné.", action: "Supprimer immédiatement le shunt et remettre l'interrupteur de sécurité en service." },
        malfixe: { cause: "Interrupteur de sécurité décalé / mal aligné avec la porte.", action: "Réajuster et fixer l'interrupteur de sécurité pour garantir le déclenchement." },
        bricolage: { cause: "Interrupteur de sécurité bloqué manuellement (scotch / cale / fil).", action: "Retirer le dispositif de neutralisation et rétablir la sécurité d'origine." },
        usure: { cause: "Contact de l'interrupteur de sécurité usé / oxydé.", action: "Remplacer l'interrupteur de sécurité dégradé." }
      }
    },
    carter: {
      cat: 'secu', label: 'Carter de protection', subject: "Carter de protection",
      keywords: 'carter capot cache grille protection patte metallique absent ouvert كارتير غطاء',
      canal: 'Agent Technique', critCat: 'Parties tournantes',
      desc: "Exposition des opérateurs à un risque de happement / coincement lors des interventions près des parties tournantes.",
      cause: "Carter de protection ouvert / manquant ou ne déclenchant pas l'interrupteur de sécurité.",
      action: "Remettre en état le carter de protection / ajouter la patte métallique de déclenchement.",
      variants: {
        absent: { cause: "Carter de protection manquant sur la zone des parties tournantes.", action: "Fabriquer et installer un carter de protection conforme." },
        endommage: { cause: "Carter de protection cassé / déformé.", action: "Réparer ou remplacer le carter de protection." },
        hs: { cause: "Système de fermeture / verrouillage du carter hors service.", action: "Réparer le système de verrouillage du carter et tester." },
        malfixe: { cause: "Carter ouvert / mal fixé ou n'atteignant pas l'interrupteur de sécurité.", action: "Refixer le carter et ajouter / ajuster la patte métallique de déclenchement." },
        bricolage: { cause: "Carter maintenu de manière non conforme (fil de fer / corde).", action: "Remettre un système de fixation et de fermeture conforme." },
        usure: { cause: "Charnières / fixations du carter usées.", action: "Remplacer les charnières et sécuriser la fermeture du carter." }
      }
    },
    barriere: {
      cat: 'secu', extraCats: ['5s'], label: 'Barrière / Garde-corps', subject: "Barrière de protection / garde-corps",
      keywords: 'barriere garde corps gard corps grillage soudure instable acces casse تهرس مهرس بارير كارد حاجز 5s',
      canal: 'Agent 5S', critCat: 'Parties tournantes',
      desc: "Exposition des opérateurs à un risque de chute de barrière et d'accès non sécurisé aux parties tournantes.",
      cause: "Barrière de protection / garde-corps endommagé ou fixation dessoudée au sol.",
      action: "Redresser, ressouder et renforcer la fixation de la barrière / garde-corps.",
      variants: {
        absent: { cause: "Absence de barrière / garde-corps autour de la zone dangereuse.", action: "Installer une barrière / garde-corps conforme et fixé au sol." },
        endommage: { cause: "Barrière de protection / garde-corps cassé, tordu ou endommagé.", action: "Réparer / redresser ou remplacer la barrière de protection / garde-corps et renforcer sa fixation." },
        malfixe: { cause: "Fixation de la barrière / garde-corps dessoudée au sol (instable).", action: "Ressouder et ancrer solidement la barrière au sol." },
        bricolage: { cause: "Barrière maintenue provisoirement (palette / ruban / fil).", action: "Installer une barrière rigide réglementaire." },
        usure: { cause: "Corrosion / dégradation avancée du garde-corps.", action: "Remplacer l'élément corrodé et appliquer une protection anti-rouille." }
      }
    },
    prise: {
      cat: 'elec', label: 'Prise électrique', subject: "Prise électrique",
      keywords: 'prise femelle male fiche cassee bricolage electrique etanche بريس بريز',
      canal: 'Agent Technique', critCat: 'Électricité',
      desc: "Exposition des opérateurs à un risque d'électrisation / court-circuit lors du branchement ou de l'utilisation de l'équipement.",
      cause: "Prise électrique femelle cassée / réparée de manière non conforme (artisanale).",
      action: "Remplacer par une prise électrique industrielle étanche conforme.",
      variants: {
        absent: { cause: "Absence de couvercle / fiche de prise conforme.", action: "Installer une prise industrielle étanche complète avec capot." },
        endommage: { cause: "Prise électrique cassée / fissurée (parties actives accessibles).", action: "Remplacer par une prise électrique industrielle étanche conforme." },
        hs: { cause: "Prise électrique hors service / faux contact.", action: "Vérifier la ligne et remplacer la prise électrique." },
        malfixe: { cause: "Prise électrique descellée / arrachée du mur ou coffret.", action: "Refixer solidement la prise électrique et vérifier le serrage des fils." },
        bricolage: { cause: "Prise réparée de manière artisanale (scotch / raccord direct sans fiche).", action: "Supprimer le bricolage et poser une prise industrielle étanche conforme." },
        usure: { cause: "Traces d'échauffement / oxydation / câble dénudé à l'entrée de la prise.", action: "Couper la partie abîmée et remplacer par une prise neuve conforme." }
      }
    },
    cable: {
      cat: 'elec', label: 'Câbles sous tension', subject: "Câbles électriques",
      keywords: 'cable fil denude tension electrique gaine isole apparent كابل خيوط',
      canal: 'Agent Technique', critCat: 'Électricité',
      desc: "Exposition des opérateurs à un risque d'électrisation ou d'électrocution lors des interventions à proximité de la zone électrique.",
      cause: "Câbles électriques sous tension accessibles / isolation endommagée.",
      action: "Sécuriser, isoler et protéger les câbles sous tension dans un conduit conforme.",
      variants: {
        absent: { cause: "Absence de gaine / conduit de protection sur les câbles sous tension.", action: "Installer une gaine / goulotte de protection conforme." },
        endommage: { cause: "Câble électrique écrasé / gaine coupée laissant apparaître les conducteurs.", action: "Remplacer le câble endommagé et protéger le passage." },
        malfixe: { cause: "Câbles électriques pendants / traînant au sol dans le passage.", action: "Fixer les câbles en hauteur ou poser un passe-câble conforme." },
        bricolage: { cause: "Raccordement de câbles effectué au scotch (sans boîte de dérivation).", action: "Supprimer le raccordement artisanal et poser une boîte de dérivation étanche." },
        usure: { cause: "Isolation des câbles usée / vieillie par la chaleur ou le frottement.", action: "Remplacer les câbles dégradés et vérifier le cheminement." }
      }
    },
    boitier: {
      cat: 'elec', label: 'Boîtier moteur / Armoire', subject: "Boîtier électrique / armoire",
      keywords: 'boitier moteur armoire coffret electrique ouvert casse porte بواطيي ارموار',
      canal: 'Agent Technique', critCat: 'Électricité',
      desc: "Exposition des opérateurs à un risque d'électrisation et d'intrusion de poussière/eau au niveau de l'alimentation moteur.",
      cause: "Boîtier de raccordement moteur cassé / coffret électrique ouvert.",
      action: "Réparer / remplacer le boîtier électrique et vérifier sa fermeture étanche.",
      variants: {
        absent: { cause: "Absence de couvercle / porte sur le boîtier moteur ou l'armoire.", action: "Remettre un couvercle / une porte étanche conforme." },
        endommage: { cause: "Boîtier de raccordement moteur cassé / fissuré.", action: "Remplacer le boîtier électrique et assurer son étanchéité." },
        hs: { cause: "Serrure / système de fermeture de l'armoire hors service.", action: "Réparer / remplacer la serrure et fermer l'armoire." },
        malfixe: { cause: "Boîtier / armoire électrique laissé ouvert ou mal fixé.", action: "Fermer et verrouiller l'armoire / refixer le boîtier solidement." },
        bricolage: { cause: "Boîtier maintenu fermé de façon artisanale (fil / scotch).", action: "Réparer la fixation d'origine pour garantir la fermeture étanche." },
        usure: { cause: "Joint d'étanchéité du boîtier usé / présence de poussière interne.", action: "Nettoyer l'intérieur et remplacer le joint d'étanchéité." }
      }
    },
    armoire_ouverte: {
      cat: 'elec', label: 'Armoire électrique ouverte', subject: "Armoire électrique",
      keywords: 'armoire electrique ouverte porte coffret fermer serrure maintenance محلولة ارموار',
      canal: 'Agent Technique', critCat: 'Armoires électriques',
      desc: "Exposition des opérateurs à un risque d'électrisation / contact direct et d'intrusion de poussière au niveau de l'armoire électrique.",
      cause: "Porte de l'armoire électrique laissée ouverte / non verrouillée.",
      action: "Fermer immédiatement l'armoire électrique (fermeture simple par maintenance sans bon si serrure intacte).",
      variants: {
        malfixe: { cause: "Porte de l'armoire électrique laissée ouverte ou mal enclenchée.", action: "Fermer et verrouiller l'armoire électrique (sans bon si serrure intacte)." },
        hs: { cause: "Serrure / poignée de l'armoire électrique hors service empêchant la fermeture.", action: "Réparer / remplacer la serrure et fermer l'armoire (Bon maintenance requis)." },
        endommage: { cause: "Porte ou charnière de l'armoire électrique endommagée.", action: "Réparer la porte / charnière et assurer la fermeture sécurisée." },
        absent: { cause: "Porte / plastron de l'armoire électrique absent(e).", action: "Remettre une porte / plastron conforme et verrouiller l'armoire." }
      }
    },
    palan: {
      cat: 'levage', label: 'Palan', subject: "Palan de levage",
      keywords: 'palan potence axe galet alignement chaine levage bobine بالان',
      canal: 'Agent Technique', critCat: 'Palan / Levage',
      desc: "Exposition des opérateurs à un risque de basculement ou de chute de charge (bobine) lors des opérations de levage.",
      cause: "Palan éloigné de la zone active / non-alignement entre l'axe du galet et le crochet.",
      action: "Repositionner le palan dans l'axe de levage et vérifier la stabilité de la charge.",
      variants: {
        endommage: { cause: "Structure / boîte à boutons / chaîne du palan endommagée.", action: "Mettre le palan hors service et procéder à la réparation / au remplacement." },
        hs: { cause: "Palan / commande de levage hors service ou bouton coincé.", action: "Réviser le boîtier de commande / réparer le palan avant remise en service." },
        malfixe: { cause: "Palan éloigné de la zone active / désalignement entre l'axe du galet et le crochet.", action: "Changer l'emplacement du palan pour l'aligner avec la zone de levage." },
        usure: { cause: "Usure du câble / chaîne / galet du palan.", action: "Remplacer les pièces usées et réaliser un contrôle de levage." }
      }
    },
    linguet: {
      cat: 'levage', label: 'Linguet de sécurité', subject: "Linguet de sécurité du crochet",
      keywords: 'linguet crochet palan securite absent casse charge لانغي',
      canal: 'Agent Technique', critCat: 'Palan / Levage',
      desc: "Exposition des opérateurs à un risque grave de décrochage et de chute de charge lors de la manutention au palan.",
      cause: "Absence de linguet de sécurité sur le crochet du palan.",
      action: "Installer un linguet de sécurité conforme sur le crochet du palan.",
      variants: {
        absent: { cause: "Absence de linguet de sécurité sur le crochet du palan.", action: "Installer un linguet de sécurité conforme sur le crochet du palan." },
        endommage: { cause: "Linguet de sécurité tordu / cassé.", action: "Remplacer le linguet de sécurité endommagé." },
        hs: { cause: "Ressort du linguet de sécurité hors service (ne revient pas en place).", action: "Remplacer le linguet et son ressort de rappel." },
        bricolage: { cause: "Linguet remplacé / maintenu de manière non conforme.", action: "Installer un linguet de sécurité certifié d'origine." }
      }
    },
    goupille: {
      cat: 'levage', label: 'Goupille / Levier cric', subject: "Goupille de sécurité du levier cric",
      keywords: 'goupille cric levier blocage mmh manutention كريك كوبيل',
      canal: 'Agent Technique', critCat: 'Palan / Levage',
      desc: "Exposition des opérateurs à un risque de choc ou de coincement en cas de décrochage du levier lors de la manutention.",
      cause: "Absence de goupille de blocage / sécurité au niveau du levier de cric.",
      action: "Ajouter une goupille de sécurité conforme sur le levier de cric.",
      variants: {
        absent: { cause: "Absence de goupille de sécurité au niveau du levier de cric.", action: "Ajouter une goupille de sécurité conforme sur le levier de cric." },
        endommage: { cause: "Goupille / axe du levier de cric tordu ou cassé.", action: "Remplacer la goupille de sécurité endommagée." },
        bricolage: { cause: "Goupille remplacée par un clou / fil de fer non conforme.", action: "Retirer le bricolage et poser une goupille de sécurité conforme." },
        usure: { cause: "Jeu important / usure au niveau du trou de goupille.", action: "Réparer l'axe et installer une goupille neuve." }
      }
    },
    sangle: {
      cat: 'levage', label: 'Sangle / Élingue', subject: "Sangle / élingue de levage",
      keywords: 'sangle elingue chaine usure dechirure levage سانكل',
      canal: 'Agent Technique', critCat: 'Palan / Levage',
      desc: "Exposition des opérateurs à un risque de rupture et de chute de charge lors de la manutention.",
      cause: "Sangle / élingue de levage usée ou endommagée.",
      action: "Mettre hors service la sangle endommagée et la remplacer par une neuve certifiée.",
      variants: {
        absent: { cause: "Étiquette CMU / plaque de contrôle absente sur l'élingue.", action: "Retirer du service et utiliser un accessoire certifié avec CMU lisible." },
        endommage: { cause: "Sangle déchirée / coupée ou maillon d'élingue déformé.", action: "Réformer immédiatement et remplacer par une neuve certifiée." },
        usure: { cause: "Sangle / élingue fortement effilochée / usée.", action: "Retirer du service et remplacer par une sangle neuve certifiée." },
        bricolage: { cause: "Sangle nouée ou raccordée de manière non conforme.", action: "Interdire l'utilisation et remplacer par un accessoire adapté." }
      }
    },
    fuite: {
      cat: 'chimique', label: "Fuite d'huile / produit", subject: "Fuite d'huile / produit",
      keywords: 'fuite huile graisse produit suintement goutte sol فويت زيت',
      canal: 'Agent Technique', critCat: 'Environnement / Chimique',
      desc: "Exposition des opérateurs à un risque de glissade / chute de plain-pied et de pollution de la zone de travail.",
      cause: "Fuite d'huile / produit au niveau de l'équipement ou de la canalisation.",
      action: "Réparer l'origine de la fuite et nettoyer immédiatement la zone souillée.",
      variants: {
        endommage: { cause: "Flexible / joint / raccord fissuré provoquant une fuite.", action: "Remplacer le flexible / joint défectueux et nettoyer le sol." },
        malfixe: { cause: "Raccord / bouchon desserré provoquant un suintement.", action: "Resserrer le raccord, vérifier l'étanchéité et nettoyer la zone." },
        usure: { cause: "Fuite d'huile / produit due à l'usure du joint / tuyauterie.", action: "Réparer l'origine de la fuite, absorber et dégraisser le sol." }
      }
    },
    bac: {
      cat: 'chimique', label: 'Bac de rétention', subject: "Bac de rétention",
      keywords: 'bac retention etanche debordement cuve bidon باك',
      canal: 'Agent 5S', critCat: 'Environnement / Chimique',
      desc: "Exposition à un risque de déversement chimique, de pollution du sol et de brûlure / glissade.",
      cause: "Absence ou capacité insuffisante du bac de rétention étanche.",
      action: "Installer un bac de rétention étanche de capacité réglementaire.",
      variants: {
        absent: { cause: "Bidons / fûts stockés directement au sol sans bac de rétention.", action: "Installer un bac de rétention étanche adapté." },
        endommage: { cause: "Bac de rétention fissuré / percé (non étanche).", action: "Remplacer le bac de rétention par un modèle étanche conforme." },
        bricolage: { cause: "Bac de rétention insuffisant ou non conforme au produit.", action: "Remplacer par un bac de rétention étanche de capacité réglementaire." },
        usure: { cause: "Bac de rétention plein / encombré de résidus.", action: "Vidanger et nettoyer le bac de rétention conformément à la consigne." }
      }
    },
    acide: {
      cat: 'chimique', label: "Bidons d'acide / FDS", subject: "Stockage bidons d'acide",
      keywords: 'acide bidon chimique etiquette fds pictogramme اسيد حمض',
      canal: 'Agent 5S', critCat: 'Environnement / Chimique',
      desc: "Exposition des opérateurs à un risque de brûlure chimique et de contamination en cas de renversement.",
      cause: "Stockage de bidons d'acide sans rétention adaptée / étiquetage manquant.",
      action: "Mettre en place un bac de rétention étanche et afficher l'étiquetage / FDS.",
      variants: {
        absent: { cause: "Absence d'étiquetage / pictogramme de danger / FDS sur le stockage d'acide.", action: "Étiqueter les bidons et afficher la FDS au poste de stockage." },
        endommage: { cause: "Bidon d'acide fissuré / déformé.", action: "Transvaser immédiatement dans un contenant étanche compatible et évacuer." },
        malfixe: { cause: "Bouchon de bidon d'acide manquant / mal fermé.", action: "Fermer hermétiquement ou remplacer le bouchon du bidon." },
        bricolage: { cause: "Transvasement d'acide dans une bouteille non identifiée / non conforme.", action: "Interdire ce contenant, transvaser dans un bidon homologué et étiqueté." }
      }
    },
    encombrement: {
      cat: '5s', label: 'Encombrement / Allée', subject: "Allée de circulation / accès",
      keywords: 'encombrement allee bloque passage palette dechet 5s ordre زحام',
      canal: 'Agent 5S', critCat: '5S / Ordre',
      desc: "Exposition des opérateurs à un risque de trébuchement, de choc et d'entrave à l'évacuation d'urgence.",
      cause: "Encombrement de l'allée de circulation / stockage non autorisé au poste.",
      action: "Dégager immédiatement l'allée et ranger le matériel dans la zone dédiée.",
      variants: {
        malfixe: { cause: "Palettes / matériel dépassant dans l'allée de circulation.", action: "Réaligner le stockage à l'intérieur du marquage au sol." },
        bricolage: { cause: "Stockage provisoire non autorisé devant l'extincteur / sortie de secours.", action: "Dégager immédiatement l'accès sécurité et rappeler la consigne 5S." }
      }
    },
    sol: {
      cat: '5s', label: 'Sol glissant / Dégradé', subject: "Sol de la zone de travail",
      keywords: 'sol glissant chute flaque huile eau debris salete زلق',
      canal: 'Agent 5S', critCat: '5S / Ordre',
      desc: "Exposition des opérateurs à un risque de glissade et de chute de plain-pied lors des déplacements.",
      cause: "Présence d'huile / eau / débris rendant le sol glissant.",
      action: "Nettoyer et dégraisser le sol immédiatement et poser une signalisation temporaire.",
      variants: {
        endommage: { cause: "Sol dégradé / trou / fissure / tôle soulevée dans le passage.", action: "Réparer le sol / refixer la tôle et baliser la zone." },
        usure: { cause: "Présence d'huile / eau / débris rendant le sol glissant.", action: "Nettoyer et dégraisser immédiatement le sol et poser un panneau temporaire." }
      }
    },
    signal: {
      cat: '5s', label: 'Signalisation / Traçage', subject: "Signalisation / traçage au sol",
      keywords: 'signal signalisation tracage panneau marquage affichage بلاكا',
      canal: 'Agent 5S', critCat: '5S / Ordre',
      desc: "Exposition des opérateurs à un risque de confusion des zones piéton/chariot et de non-respect des consignes.",
      cause: "Absence ou dégradation du traçage au sol / panneau de signalisation.",
      action: "Refaire le marquage au sol et installer la signalisation de sécurité appropriée.",
      variants: {
        absent: { cause: "Absence de panneau de signalisation / marquage au sol.", action: "Installer la signalisation et réaliser le traçage au sol." },
        endommage: { cause: "Panneau de signalisation cassé / tombé / illisible.", action: "Remplacer et refixer le panneau de signalisation." },
        usure: { cause: "Traçage au sol effacé / dégradé.", action: "Refaire la peinture de marquage au sol." }
      }
    },
    stockage: {
      cat: '5s', label: 'Stockage / Calage bobine', subject: "Stockage / calage bobine",
      keywords: 'stock stockage bobine calage arrimage chute hauteur طوكاج',
      canal: 'Agent 5S', critCat: '5S / Ordre',
      desc: "Exposition des opérateurs à un risque d'écrasement par renversement ou roulement de bobine.",
      cause: "Stockage / calage de bobine insuffisant ou instable.",
      action: "Sécuriser l'arrimage et installer des cales conformes sous les bobines.",
      variants: {
        absent: { cause: "Absence de cales de blocage sous les bobines stockées.", action: "Installer immédiatement des cales conformes sous chaque bobine." },
        malfixe: { cause: "Bobine / charge mal calée ou empilement instable.", action: "Réorganiser le stockage, réduire la hauteur et sécuriser l'arrimage." },
        bricolage: { cause: "Calage improvisé non conforme (morceaux de bois fragiles).", action: "Remplacer par des cales réglementaires adaptées à la charge." }
      }
    },
    spark_tester: {
      cat: 'elec', label: 'Spark tester / Mise à la terre', subject: 'Spark tester',
      keywords: 'spark tester terre earth vert jaune continuite electrique haute tension',
      canal: 'Agent Technique', critCat: 'Électricité / Mise à la terre',
      desc: "Exposition des opérateurs à un risque d'électrisation et d'électrocution par contact indirect au niveau du spark tester.",
      cause: "Câble de mise à la terre (vert/jaune) non raccordé sur la borne « Earth » du spark tester.\n- Défaut de continuité de la terre sur le châssis.",
      action: "Raccorder et sécuriser immédiatement la mise à la terre du spark tester, puis vérifier la continuité électrique.",
      variants: {
        non_raccorde: { cause: "Câble de mise à la terre non raccordé sur la borne « Earth ».\n- Absence de protection contre les contacts indirects.", action: "Raccorder et serrer immédiatement la mise à la terre et contrôler la continuité." },
        cosse_cassee: { cause: "Cosse / tresse de mise à la terre rompue ou détériorée.\n- Continuité électrique interrompue.", action: "Remplacer la cosse / tresse de terre et valider la continuité au multimètre." },
        isolation_talf: { cause: "Câble ou connecteur haute tension du spark tester endommagé.\n- Risque de contact direct / arc électrique.", action: "Consigner l'équipement et remplacer le câble haute tension défectueux." },
        porte_ouverte: { cause: "Capot / porte de protection du spark tester ouvert ou défectueux.\n- Accès direct aux électrodes sous tension.", action: "Refermer, réparer le verrouillage et tester la coupure de sécurité." }
      }
    },
    armoire_electrique_plus: {
      cat: 'elec', label: 'Armoire électrique (tous risques)', subject: 'Armoire électrique',
      keywords: 'armoire electrique fumee feu incendie odeur brule serrure plastron bornier ventilateur surchauffe humidite poussiere co2',
      canal: 'Agent Technique', critCat: 'Électricité / Armoires',
      desc: "Exposition des opérateurs à un risque électrique grave (électrisation, court-circuit ou départ d'incendie) au niveau de l'armoire électrique.",
      cause: "Anomalie électrique interne sur l'armoire de commande / puissance.\n- Défaut d'isolement ou de protection des pièces sous tension.",
      action: "Consigner l'armoire électrique et faire intervenir immédiatement un électricien habilité.",
      variants: {
        fumee_feu: { cause: "Dégagement de fumée / odeur de brûlé / départ de feu interne.\n- Échauffement anormal ou court-circuit sur un composant électrique.", action: "Couper immédiatement l'alimentation (mise hors tension), alerter l'équipe d'urgence (extincteur CO2) et faire diagnostiquer par un électricien." },
        porte_ouverte: { cause: "Porte d'armoire électrique ouverte / serrure défaillante.\n- Accès direct aux conducteurs sous tension.", action: "Fermer et réparer immédiatement la serrure de la porte d'armoire." },
        cable_denude: { cause: "Câble électrique dénudé / presse-étoupe manquant / fil pendant.\n- Conducteur actif exposé sans isolation.", action: "Remplacer / isoler le câble défectueux et poser un presse-étoupe conforme." },
        plastron_absent: { cause: "Plastron / cache-bornier interne manquant ou déplacé.\n- Degré de protection IP non respecté face aux contacts directs.", action: "Remettre en place le plastron / cache-bornier conforme." },
        surchauffe: { cause: "Surchauffe anormale / ventilateur ou filtre d'armoire hors service.\n- Risque de dégradation thermique et d'arc électrique.", action: "Remplacer le ventilateur, nettoyer les filtres et contrôler la température interne." },
        humidite_poussiere: { cause: "Présence d'humidité, d'eau ou d'accumulation de poussière dans l'armoire.\n- Risque élevé de défaut d'isolement et de court-circuit.", action: "Consigner, assécher / dépoussiérer l'armoire et supprimer la source d'humidité." },
        signal_co2: { cause: "Absence de signalisation de danger électrique ou d'extincteur CO2 à proximité.\n- Retard de réaction en cas d'incident électrique.", action: "Installer la signalisation réglementaire et placer un extincteur CO2 vérifié." }
      }
    },
    surface_chaude: {
      cat: 'therm', label: 'Surface chaude / Brûlure', subject: 'Zone chaude',
      keywords: 'surface chaude brulure chaleur calorifugeage extrudeuse gaineuse tete moule thermique',
      canal: 'Agent Technique', critCat: 'Risque thermique',
      desc: "Exposition des opérateurs à un risque de brûlure thermique par contact avec une surface chaude.",
      cause: "Protection thermique / calorifugeage manquant ou détérioré.\n- Surface portée à haute température accessible sans protection.",
      action: "Remettre en place le calorifugeage / carter thermique et installer la signalisation de danger.",
      variants: {
        carter_absent: { cause: "Carter thermique / protection isolante manquant ou ouvert.\n- Contact direct possible avec les parties chaudes.", action: "Réinstaller et fixer le carter de protection thermique." },
        calorifugeage: { cause: "Calorifugeage dégradé ou déchiré.\n- Dégagement thermique anormal vers le poste de travail.", action: "Remplacer le calorifugeage endommagé sur la zone concernée." },
        signal_absente: { cause: "Absence de pictogramme « Surface chaude / Risque de brûlure ».\n- Défaut d'information des opérateurs.", action: "Apposer immédiatement la signalisation thermique réglementaire." }
      }
    },
    piece_saillante: {
      cat: '5s', label: 'Pièce saillante / Ferraille / Coupure', subject: 'Pièce saillante',
      keywords: 'ferraille hdid piece saillante pointe bavure tranchant coupure perforation clou vis depasse',
      canal: 'Agent 5S', critCat: '5S / Circulation',
      desc: "Exposition des opérateurs à un risque de coupure, de perforation et de trébuchement au niveau du passage / poste de travail.",
      cause: "Pièce métallique saillante / arête vive / élément dépassant non protégé.\n- Présence d'un obstacle dangereux dans la zone d'évolution des opérateurs.",
      action: "Éliminer / meuler la pièce saillante ou sécuriser avec un capuchon de protection.",
      variants: {
        ferraille_sol: { cause: "Tige / ferraille / boulon dépassant du sol ou de la structure.\n- Risque de perforation ou de chute de plain-pied.", action: "Couper à ras / retirer l'élément saillant et reprendre la surface." },
        arete_vive: { cause: "Arête vive / tôle coupante non ébavurée sur capot ou châssis.\n- Risque de coupure lors de la manipulation ou du passage.", action: "Ébavurer / protéger l'arête vive avec un joint ou rebord de sécurité." },
        plaque_relevee: { cause: "Plaque de sol relevée / déformée ou fixation absente.\n- Dénivellation dangereuse dans la zone de circulation.", action: "Redresser et fixer solidement la plaque de sol." }
      }
    }
  };

const SMART_VARIANT_DESCS = {
    armoire_ouverte: {
      malfixe: "Exposition des opérateurs à un risque d'électrisation par contact direct avec les parties sous tension.",
      hs: "Exposition des opérateurs à un risque d'électrisation par accès non verrouillé aux composants sous tension.",
      endommage: "Exposition des opérateurs à un risque d'électrisation et de projection / court-circuit au niveau de l'armoire électrique.",
      absent: "Exposition des opérateurs à un risque grave d'électrisation et d'électrocution par accès libre aux pièces nues sous tension."
    },
    spark_tester: {
      non_raccorde: "Exposition des opérateurs à un risque d'électrisation et d'électrocution par contact indirect au niveau du spark tester.",
      cosse_cassee: "Exposition des opérateurs à un risque d'électrisation et d'électrocution par perte de continuité de la mise à la terre.",
      isolation_talf: "Exposition des opérateurs à un risque grave d'électrocution et d'arc électrique haute tension au niveau du spark tester.",
      porte_ouverte: "Exposition des opérateurs à un risque grave d'électrocution par contact direct avec la zone haute tension du spark tester."
    },
    armoire_electrique_plus: {
      fumee_feu: "Exposition des opérateurs et des installations à un risque grave d'incendie, d'intoxication par fumées et d'électrocution.",
      porte_ouverte: "Exposition des opérateurs à un risque d'électrisation par contact direct avec les pièces sous tension de l'armoire.",
      cable_denude: "Exposition des opérateurs à un risque d'électrisation, d'électrocution et de court-circuit.",
      plastron_absent: "Exposition des opérateurs à un risque grave d'électrisation et d'électrocution par accessibilité directe aux bornes sous tension.",
      surchauffe: "Exposition des opérateurs et des installations à un risque d'échauffement anormal, d'arc électrique et de départ d'incendie.",
      humidite_poussiere: "Exposition des opérateurs à un risque de défaut d'isolement, de court-circuit et de départ d'incendie électrique.",
      signal_co2: "Exposition des opérateurs à un risque d'intervention tardive ou inadaptée en cas de départ de feu électrique."
    },
    surface_chaude: {
      carter_absent: "Exposition des opérateurs à un risque grave de brûlure thermique par contact direct avec la zone chaude.",
      calorifugeage: "Exposition des opérateurs à un risque de brûlure thermique par contact accidentel avec une surface non isolée.",
      signal_absente: "Exposition des opérateurs à un risque de brûlure thermique par défaut d'identification et d'avertissement du danger chaud."
    },
    piece_saillante: {
      ferraille_sol: "Exposition des opérateurs à un risque de perforation, de coupure et de trébuchement lors des déplacements.",
      arete_vive: "Exposition des opérateurs à un risque de coupure et de blessure aux mains ou aux membres lors des interventions.",
      plaque_relevee: "Exposition des opérateurs à un risque de trébuchement, de chute de plain-pied et de choc au niveau du sol."
    }
  };

function resolveSmartVariant(t, stateId) {
    if (!stateId || stateId === 'default') {
      return { desc: t.desc, cause: t.cause, action: t.action, stateLabel: '' };
    }
    const stObj = IMACAB_SMART_STATES.find(s => s.id === stateId);
    const stLabel = stObj ? stObj.label : stateId;
    if (t.variants && t.variants[stateId]) {
      const varDesc = (t.id && SMART_VARIANT_DESCS[t.id] && SMART_VARIANT_DESCS[t.id][stateId]) || t.variants[stateId].desc || t.desc;
      return { desc: varDesc, cause: t.variants[stateId].cause, action: t.variants[stateId].action, stateLabel: stLabel };
    }
    const subj = t.subject || t.label;
    const fallbacks = {
      absent: { cause: subj + " absent / manquant.", action: "Installer " + subj.toLowerCase() + " conforme." },
      endommage: { cause: subj + " endommagé / cassé.", action: "Réparer ou remplacer " + subj.toLowerCase() + "." },
      hs: { cause: subj + " non fonctionnel / hors service.", action: "Réparer / remettre en état " + subj.toLowerCase() + " et tester." },
      shunte: { cause: subj + " shunté / neutralisé.", action: "Supprimer immédiatement le shunt et rétablir la fonction normale." },
      malfixe: { cause: subj + " mal fixé / ouvert / instable.", action: "Refixer solidement / ajuster " + subj.toLowerCase() + "." },
      bricolage: { cause: subj + " réparé de manière non conforme (bricolage).", action: "Supprimer le bricolage et remettre en conformité." },
      usure: { cause: subj + " usé / dégradé.", action: "Remplacer / remettre en état " + subj.toLowerCase() + "." }
    };
    const fb = fallbacks[stateId] || { cause: t.cause, action: t.action };
    return { desc: t.desc, cause: fb.cause, action: fb.action, stateLabel: stLabel };
  }

function normSmartStr(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }

function matchSmartTemplates(query, catId) {
    const q = normSmartStr(query);
    const items = Object.entries(SST_TEMPLATES).map(([id, t]) => ({ id, ...t }));
    return items.filter(t => {
      if (catId && catId !== 'all' && t.cat !== catId && !(t.extraCats && t.extraCats.includes(catId))) return false;
      if (!q) return true;
      const hay = normSmartStr([t.label, t.keywords, t.cause, t.desc, t.action, t.critCat].join(' '));
      return q.split(/\s+/).every(tok => hay.includes(tok));
    });
  }

function b64ToUint8(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

function fmtFrDate(iso) {
    if (!iso) return '';
    const p = iso.split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
  }

/* ───── Rédaction : une ligne par idée, description commune ───── */
function lignesTxt(t) { return String(t || '').split(/\r?\n|\s*;\s+|\s+(?=\d\)\s)/).map(l => l.replace(/^\s*(?:[-•–]|\d+\s*[).])\s*/, '').replace(/\s+/g, ' ').trim()).filter(Boolean); }
function sansAcc(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' '); }
/* Ajoute l'emplacement seulement s'il n'est pas déjà dit. */
function avecLieu(t, lieu) {
  t = String(t || '').trim(); lieu = String(lieu || '').trim(); if (!lieu || !t) return t || lieu;
  const n = sansAcc(t), mots = sansAcc(lieu).split(/[^a-z0-9]+/).filter(m => m.length > 3 || /^\d+$/.test(m)).filter(m => !/^(arret|urgence|interrupteur|securite|cote|avec|pour)$/.test(m));
  if (mots.length ? mots.every(m => n.includes(m)) : n.includes(sansAcc(lieu))) return t;
  return t.replace(/\s*\.\s*$/, '') + ' (' + lieu + ').';
}

/* ───── Rédaction stricte : infinitif, article juste, majuscule et point ───── */
const VERBES = [['r[ée]parations?', 'réparer'], ['remplacements?', 'remplacer'], ['ajouts?', 'ajouter'], ['fixations?', 'fixer'], ['fermetures?', 'fermer'], ['changements?', 'changer'], ['installations?', 'installer'], ['soudures?', 'souder'], ['soudages?', 'souder'], ['remise en place', 'remettre en place'], ['mise en place', 'mettre en place'], ['remise en [ée]tat', 'remettre en état'], ['remise en conformit[ée]', 'remettre en conformité'], ['nettoyages?', 'nettoyer'], ['v[ée]rifications?', 'vérifier'], ['pose', 'poser'], ['contr[ôo]les?', 'contrôler'], ['suppressions?', 'supprimer'], ['rangements?', 'ranger'], ['[ée]vacuations?', 'évacuer'], ['d[ée]gagements?', 'dégager'], ['sensibilisations?', 'sensibiliser'], ['raccordements?', 'raccorder'], ['consignations?', 'consigner'], ['isolations?', 'isoler'], ['redressements?', 'redresser'], ['renforcements?', 'renforcer'], ['serrages?', 'serrer'], ['rebouchages?', 'reboucher'], ['d[ée]placements?', 'déplacer'], ['r[ée]glages?', 'régler'], ['peinture', 'peindre'], ['balisages?', 'baliser']];
const PARTICIPES = [[/^r[ée]par[ée]e?s?(?=[\s:])/i, 'réparer'], [/^remplac[ée]e?s?(?=[\s:])/i, 'remplacer'], [/^ajout[ée]e?s?(?=[\s:])/i, 'ajouter'], [/^install[ée]e?s?(?=[\s:])/i, 'installer'], [/^chang[ée]e?s?(?=[\s:])/i, 'changer'], [/^fix[ée]e?s?(?=[\s:])/i, 'fixer'], [/^ferm[ée]e?s?(?=[\s:])/i, 'fermer'], [/^nettoy[ée]e?s?(?=[\s:])/i, 'nettoyer'], [/^v[ée]rifi[ée]e?s?(?=[\s:])/i, 'vérifier']];
const ART = [[/^(arr[êe]ts d|interrupteurs )/i, 'les '], [/^(arr[êe]t d|interrupteur\b|enrouleur\b|armoire\b|accumulateur\b|extincteur\b)/i, "l'"], [/^(porte\b|prise\b|barri[èe]re\b|chenille\b|rubaneuse\b|grille\b)/i, 'la '], [/^(carter\b|c[âa]ble\b|palan\b|linguet\b|d[ée]rouleur\b|bo[iî]tier\b|capot\b|bac\b)/i, 'le ']];
const petit = t => /^[A-ZÀ-Ý]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1), grand = t => t.charAt(0).toUpperCase() + t.slice(1);
/* « Arrêt d'urgence dérouleur côté droit » → « arrêt d'urgence du dérouleur côté droit » */
function lierOrgane(t) {
  return t.replace(/((?:arr[êe]ts?\s+d['’]urgence)|(?:interrupteurs?(?:\s+de)?\s+s[ée]curit[ée]))\s+(d[ée]rouleurs?|enrouleurs?|chenille|rubaneuse|soleil|cabestan|treuil|pupitre|spar[ck]+[- ]?tester)/gi, (m, o, x) => `${o.replace(/^(interrupteurs?)\s+s/i, '$1 de s')} ${/^e/i.test(x) ? (/s$/i.test(x) ? 'des ' : "de l'") : /s$/i.test(x) ? 'des ' : /^(chen|rub)/i.test(x) ? 'de la ' : 'du '}${/^spar/i.test(x) ? 'Spark tester' : x.toLowerCase()}`)
    .replace(/\bde (d[ée]rouleur \d)/gi, 'du $1').replace(/\bde (d[ée]rouleur|chariot|palan|pupitre)\b(?! et)/gi, 'du $1').replace(/([a-zà-ÿ,(] )(Arr[êe]ts? d['’]urgence|Interrupteurs?)/g, (m, a, b) => a + b.toLowerCase()).replace(/((?:la|les|des) machines?) ([A-ZÀ-Ý]{4,}) (\d)/g, (m, a, b, c) => `${a} ${b.charAt(0) + b.slice(1).toLowerCase()} ${c}`).replace(/((?:en|d[ée])rouleur) ([A-ZÀ-Ý]{4,}) (\d)/g, (m, a, b, c) => `${a} de la machine ${b.charAt(0) + b.slice(1).toLowerCase()} ${c}`).replace(/interrupteur s[ée]curit[ée]/gi, m => m.charAt(0) + 'nterrupteur de sécurité');
}
const fini = t => { t = t.replace(/\s+/g, ' ').replace(/\s+([.,])/g, '$1').trim().replace(/[\s;:,]+$/, ''); return t ? grand(t).replace(/\.*$/, '') + '.' : ''; };
function complement(t) { // « de l'arrêt » → « l'arrêt », « : Arrêt » → « l'arrêt »
  t = t.trim(); let m; if ((m = t.match(/^:\s*(.*)$/))) { const x = m[1], a = ART.find(y => y[0].test(x)); return a ? a[1] + petit(x) : ': ' + petit(x); }
  return t.replace(/^du\s+/i, 'le ').replace(/^des\s+/i, 'les ').replace(/^de la\s+/i, 'la ').replace(/^de l['’]\s*/i, "l'").replace(/^d['’](une?)\s+/i, '$1 ').replace(/^d['’]/i, "l'").replace(/^de\s+/i, '');
}
function strictAction(t) {
  t = lierOrgane(String(t || '').replace(/\s+/g, ' ').replace(/^[-•–]\s*/, '').trim()); if (!t) return '';
  const tete = t.match(/^((?![Rr][ée]par|[Rr]emplac|[Aa]jout|[Ii]nstall|[Ff]ix|[Cc]hang|[Nn]ettoy|[Vv][ée]rif)[^:]{3,60}?)\s:\s([A-ZÀ-Ý].+)$/); if (tete && !/^[a-zà-ÿ]+(er|ir|re)\b/i.test(tete[1])) return strictAction(avecLieu(tete[2], tete[1]));
  for (const [re, v] of PARTICIPES) if (re.test(t)) return strictAction(v + t.replace(re, ''));
  const alt = VERBES.map(v => v[0]).join('|'), m = t.match(new RegExp(`^(${alt})(?:\\s*(\\/|et|,|ou)\\s*(${alt}))?(?=\\s*:|\\s+d(?:e|u|es)\\s|\\s+d['’])\\s*(.*)$`, 'i'));
  const inf = x => (VERBES.find(v => new RegExp(`^(?:${v[0]})$`, 'i').test(x)) || [0, x])[1];
  if (m) { const c = complement(m[4]); return fini(inf(m[1]) + (m[3] ? (m[2] === '/' || m[2] === 'ou' ? ' ou ' : ' et ') + inf(m[3]) : '') + (c.startsWith(':') ? ' ' : ' ') + c); }
  const v = t.match(/^([a-zà-ÿ]+(?:er|ir|re)(?: et [a-zà-ÿ]+(?:er|ir|re))?|Supprimer le shunt et tester|Remettre en état le palan)\s*:\s*(.*)$/i); if (v) { const c = complement(': ' + v[2]); return fini(v[1] + ' ' + c); }
  return fini(t.replace(/^([a-zà-ÿ]+er) \/ ([a-zà-ÿ]+er)\b/i, '$1 ou $2'));
}
function strictCause(t) {
  t = lierOrgane(String(t || '').replace(/\s+/g, ' ').replace(/^[-•–]\s*/, '').trim()); if (!t) return '';
  const d = t.match(/^d[ée]faillance\s*\/\s*d[ée]gradation\s*(.*)$/i); if (d) { const c = complement(d[1]); return fini('Défaillance ou dégradation ' + (c.startsWith(':') ? c : c.startsWith('le ') ? 'du ' + c.slice(3) : c.startsWith('les ') ? 'des ' + c.slice(4) : 'de ' + c)); }
  const tete = t.match(/^((?:arr[êe]t|interrupteur|enrouleur|d[ée]rouleur|chenille|rubaneuse|c[ôo]t[ée]|commande|soleil|spark)[^:]{0,60}?)\s:\s([A-ZÀ-Ý].+)$/i); if (tete && /^[A-ZÀ-Ý]/.test(tete[2])) return strictCause(avecLieu(tete[2], tete[1]));
  return fini(t.replace(/^dysfonctionnement d['’]arr[êe]t/i, "Dysfonctionnement de l'arrêt").replace(/armoire [ée]lectrique ouvert\b/i, 'armoire électrique ouverte').replace(/^acc[èe]s facile vers\b/i, 'Accès non protégé aux').replace(/((?:é|ée|és|ées|el|elle)) \/ (?=[a-zà-ÿ]+(?:é|ée|és|ées|el|elle)(?![a-zà-ÿ]))/g, '$1 ou '));
}
const strictTxt = (t, k) => lignesTxt(t).map(k === 'cause' ? strictCause : strictAction).filter((x, i, l) => x && l.indexOf(x) === i).join('\n');
const ORGANES_MACHINE = [[/d[ée]rouleur/i, 'le dérouleur', 'les dérouleurs'], [/enrouleur/i, "l'enrouleur", 'les enrouleurs'], [/chenille/i, 'la chenille', 'les chenilles'], [/rubaneuse/i, 'la rubaneuse', 'les rubaneuses'], [/soleil/i, 'le soleil', 'les soleils'], [/spar[ck]+/i, 'le Spark tester', 'les Spark testers'], [/treuil/i, 'le treuil', 'les treuils'], [/cabestan/i, 'le cabestan', 'les cabestans'], [/accumulateur/i, "l'accumulateur", 'les accumulateurs'], [/bobinoir/i, 'le bobinoir', 'les bobinoirs'], [/palan|crochet|linguet/i, 'le palan', 'les palans'], [/armoire/i, "l'armoire électrique", 'les armoires électriques'], [/pupitre|commande/i, 'le poste de commande', 'les postes de commande']];
function organesCites(l) {
  const r = new Map();
  l.forEach(e => { const src = e.critCat === 'Palan / Levage' ? 'palan' : String(e.emplacement || '').trim() || [e.cause, e.action].join(' '); ORGANES_MACHINE.forEach(([re, un, pl]) => { const m = src.match(re); if (!m) return; const x = r.get(un) || { pl, n: new Set() }; r.set(un, x); const k = src.slice(m.index).match(/^[\p{L}]+\s*(?:n\s*[°o]?\s*)?(\d+)/iu); if (k) x.n.add(k[1]); }); });
  return [...r].map(([un, x]) => { const n = [...x.n].sort((a, b) => a - b); return n.length > 1 ? x.pl + ' ' + enListe(n) : un + (n.length ? ' ' + n[0] : ''); });
}
const enListe = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1];
const DANGERS = [
  ['arret', /arr[êe]ts?.{0,4}d.?urgence|coup de poing|arr[êe]t(?:er)? rapide/i, ''],
  ['levage', /palan|linguet|levage|[ée]lingue|charge suspendue|crochet|levier cric/i, 'de chute de charge suspendue'],
  ['meca', /tournant|entra[iî]nement|happement|coincement|[ée]crasement|carter|interrupteur|grillag|barri[èe]re|parties? mobiles?|cisaillement/i, "d'entraînement et d'écrasement par les parties mobiles"],
  ['elec', /[ée]lectri[sqc]|[ée]lectrocution|sous tension|armoire|mise [àa] la terre/i, "d'électrisation ou d'électrocution"],
  ['chimie', /acide|chimique|silane|r[ée]tention|pollution|d[ée]versement/i, "d'exposition à un produit chimique et de pollution du sol"],
  ['chute', /gliss|tr[ée]buch|plain.?pied|huile au sol|fuite d.huile|sol (?:d[ée]grad|gliss)|encombr/i, 'de glissade et de chute de plain-pied'],
  ['feu', /incendie|extincteur|\bRIA\b/i, "d'incendie mal maîtrisé"],
  ['chaud', /br[ûu]lure|surface chaude/i, 'de brûlure'],
  ['circ', /pi[ée]ton|chariot|tra[çc]age/i, 'de collision entre piétons et chariots'],
  ['coupe', /coupure|saillant|ferraille/i, 'de coupure'],
  ['epi', /\bEPI\b|gants|casque|lunettes/i, 'de blessure faute de protection individuelle adaptée']];
/* Le risque se lit toujours du côté de l'opérateur : « Exposition de l'opérateur à un risque… ». */
function risqueDe(e) {
  let t = String((e || {}).risque || (e || {}).desc || '').replace(/\s+/g, ' ').trim().replace(/\.$/, ''); if (/risque d['’]accident grave \((?:arr[êe]t|interrupteur)[^)]*\)$/i.test(t)) return phraseRisque([e], (e || {}).machine); if (/^exposition/i.test(t)) return t.replace(/^exposition des op[ée]rateurs?/i, "Exposition de l'opérateur").replace(/([a-zà-ÿ]) \/ (?=[a-zà-ÿ])/g, '$1 ou ').replace(/ \+ /g, ' et ').replace(/\b(rubaneuse|soleil) ([A-ZÀ-Ý]{4,}) (\d)/g, (m, a, b, c) => `${a} de la machine ${b.charAt(0) + b.slice(1).toLowerCase()} ${c}`).replace(/de la machine$/, (e || {}).machine && !/^(zone|atelier)/i.test(e.machine) ? 'de la machine ' + e.machine : 'de la machine') + '.';
  const bas = x => x.charAt(0).toLowerCase() + x.slice(1), net = x => x.replace(/d'happement/gi, 'de happement').replace(/\s+des op[ée]rateurs?\b/gi, '').replace(/ et risque d/gi, ' et à un risque d');
  if (/^risques?\b/i.test(t)) return `Exposition de l'opérateur à un ${net(bas(t))}.`;
  if (/^(impossibilit|retard|absence de coupure|difficult)/i.test(t)) return `Exposition de l'opérateur à un risque d'accident grave (${net(bas(t))}).`;
  return phraseRisque([e], (e || {}).machine);
}
/* Un seul écart : sa propre phrase. Plusieurs : une phrase qui couvre tous les risques, avec les organes concernés. */
function decrireGroupe(l, machine) {
  l = (l || []).filter(Boolean); if (!l.length) return ''; return l.length === 1 ? risqueDe(l[0]) : phraseRisque(l, machine);
}
function phraseRisque(l, machine) {
  const vus = []; let arret = false;
  l.forEach(e => { const t = [e.critCat === 'Organes de sécurité' ? '' : e.critCat, e.organe === e.critCat ? '' : e.organe, e.emplacement, e.risque || e.desc, e.cause, e.action].join(' '); DANGERS.forEach(([k, re, txt]) => { if (!re.test(t)) return; if (k === 'arret') arret = true; else if (!vus.some(x => x[0] === k)) vus.push([k, txt]); }); });
  const r = vus.map(x => 'à un risque ' + x[1]), a = arret ? ", avec impossibilité d'arrêter rapidement la machine en cas d'urgence" : '';
  const m = String(machine || l[0].machine || '').replace(/\s*\([^)]*\)\s*/g, ' ').trim(), o = l.every(e => organesCites([e]).length) ? organesCites(l) : [], lieu = /^(zone|atelier|stock)/i.test(m) ? ` dans la ${m.charAt(0).toLowerCase() + m.slice(1)}` : l.every(e => e.critCat === 'Palan / Levage') ? ` lors de l'utilisation du palan de la machine ${m}` : ` lors des interventions sur ${o.length ? enListe(o) + ' de ' : ''}la machine ${m}`;
  return `Exposition de l'opérateur ${r.length ? enListe(r) : "à un risque d'accident grave"}${a}${a || r.length > 1 ? ',' : ''}${lieu}.`;
}
/* Texte propre à un organe coché. */
function texteOrgane(org, machine, crit, etat) {
  const pal = crit === 'Palan / Levage', int = /interrupteur/i.test(org), et = { absent: 'absent', endommage: 'endommagé', shunte: 'shunté', malfixe: 'mal fixé', bricolage: 'réparé de façon non conforme', usure: 'usé' }[etat] || 'hors service', bas = org.charAt(0).toLowerCase() + org.slice(1);
  if (pal) return { risque: `Exposition de l'opérateur à un risque de chute de charge suspendue lors de l'utilisation du palan de la machine ${machine}.`, cause: `Palan non conforme : ${bas}.`, action: `Remettre en état le palan : ${bas}.` };
  const o = organesCites([{ emplacement: org }]), ou = `${o.length ? enListe(o) + ' de ' : ''}la machine ${machine}`;
  return { risque: int ? `Exposition de l'opérateur à un risque d'entraînement et d'écrasement par les parties mobiles lors des interventions sur ${ou}.` : `Exposition de l'opérateur à un risque d'accident grave, avec impossibilité d'arrêter rapidement la machine en cas d'urgence, lors des interventions sur ${ou}.`, cause: strictCause(`${org} ${et}`), action: strictAction(`${et === 'absent' ? 'Installer' : et === 'shunté' ? 'Supprimer le shunt et tester' : 'Réparer et tester'} : ${bas}`) };
}
/* Word : répète le paragraphe qui contient un repère, une fois par ligne (le supprime s'il n'y en a pas). */
function repeterPar(xml, rep, lignes, pre) {
  for (let i = xml.indexOf(rep), g = 0; i >= 0 && g < 9; i = xml.indexOf(rep), g++) {
    const d = Math.max(xml.lastIndexOf('<w:p>', i), xml.lastIndexOf('<w:p ', i)), f = xml.indexOf('</w:p>', i) + 6, p = xml.slice(d, f);
    xml = xml.slice(0, d) + lignes.map(l => p.split(rep).join(escXml((pre || '') + l))).join('') + xml.slice(f);
  }
  return xml;
}
function rangeeDe(xml, rep) { const i = xml.indexOf(rep), d = Math.max(xml.lastIndexOf('<w:tr>', i), xml.lastIndexOf('<w:tr ', i)), f = xml.indexOf('</w:tr>', i) + 7; return [d, f]; }
/* Le logo du modèle est dans une zone de texte flottante : la même image, posée dans la cellule, reste en place partout. */
function logoFixe(xml) { return xml.replace(/<mc:AlternateContent>(?:(?!<\/mc:AlternateContent>)[\s\S])*?(<w:drawing><wp:inline[\s\S]*?<\/w:drawing>)[\s\S]*?<\/mc:AlternateContent>/, '$1'); }

function buildFo02DocxBlob(f) {
    const causesLines = lignesTxt(strictTxt(f.causes, 'cause')), acts = (f.actions || []).filter(a => a && (a.action || a.resp)).map(a => ({ ...a, action: strictTxt(a.action) }));

    const repl = {
      '{{CHK_INC}}': f.type === 'Incident' ? '☒' : '☐',
      '{{CHK_PAT}}': f.type === 'Presque accident' ? '☒' : '☐',
      '{{CHK_NC}}': f.type === 'NC SST' ? '☒' : '☐',
      '{{CHK_REC}}': f.type === 'Réclamation' ? '☒' : '☐',
      '{{DATE}}': fmtFrDate(f.date),
      '{{EMETTEUR}}': f.emetteur || S.animateur,
      '{{ZONE}}': f.zone || '',
      '{{DESC}}': f.type === 'NC SST' ? risqueDe({ risque: f.desc, machine: f.zone, cause: f.causes }) : f.desc || ''
    };
    for (let i = 0; i < 6; i++) {
      const p = (f.participants || [])[i];
      repl[`{{PART_NOM_${i}}}`] = p ? (p.nom || '') : '';
      repl[`{{PART_QUAL_${i}}}`] = p ? (p.qualite || '') : '';
    }

    let docXml = logoFixe(FO02_DOCX_BUNDLE.docXml);
    // Une cause par ligne, avec sa puce.
    [1, 2, 3].forEach(i => { docXml = repeterPar(docXml, `{{CAUSE_${i}}}`, []); });
    docXml = repeterPar(docXml, '{{CAUSE_0}}', causesLines.length ? causesLines : ['']);
    // Une action par rangée : son responsable, son bon et ses dates restent en face.
    const [d0, f0] = rangeeDe(docXml, '{{ACT_DESC}}'), ranger = docXml.slice(d0, f0), la = acts.length ? acts : [{}], vides = /<w:p(?: [^>]*)?>(?:(?!<w:t[ >]|<\/w:p>)[\s\S])*<\/w:p>/g;
    const haut = Math.max(0, Math.floor((2775 - Math.max(0, causesLines.length - 4) * 280) / la.length));
    docXml = docXml.slice(0, d0) + la.map(a => {
      let x = ranger.replace(/<w:trHeight w:val="\d+"/, `<w:trHeight w:val="${haut}"`); if (la.length > 1) x = x.replace(vides, '');
      const l = lignesTxt(a.action); x = repeterPar(x, '{{ACT_DESC}}', l.length ? l : [''], l.length ? '- ' : '');
      x = repeterPar(x, '{{ACT_RESP}}', [a.resp, a.bon ? (/^(sans|trait|cl[oô]tur)/i.test(a.bon) ? 'Clôturé sans bon' : 'Bon ' + a.bon) : ''].filter(Boolean).concat(a.resp || a.bon ? [] : ['']));
      return x.split('{{ACT_DPREV}}').join(escXml(fmtFrDate(a.datePrevue))).split('{{ACT_DREAL}}').join(escXml(fmtFrDate(a.dateReal)));
    }).join('') + docXml.slice(f0);
    Object.keys(repl).forEach(k => {
      docXml = docXml.split(k).join(escXml(repl[k]));
    });

    const files = [{ name: 'word/document.xml', content: docXml }];
    Object.keys(FO02_DOCX_BUNDLE.files).forEach(fname => {
      files.push({ name: fname, bytes: b64ToUint8(FO02_DOCX_BUNDLE.files[fname]) });
    });
    return buildZip(files, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  }

const FO02_TYPE_PRESETS = {
    'Incident': [
      { lbl: 'Blessure main / Soins internes', desc: 'Blessure légère à la main lors de la manipulation — prise en charge soins internes.', risque: 'Lésion / coupure main nécessitant soins internes.', cause: '- Manutention sans gants adaptés ou contact avec arête vive.' },
      { lbl: 'Coupure / Égratignure', desc: "Coupure superficielle au niveau du poste de travail — soins internes effectués.", risque: 'Risque d\'infection ou aggravation sans soins immédiats.', cause: '- Présence d\'outil tranchant ou bavure métallique.' },
      { lbl: 'Choc / Contusion', desc: 'Choc mineur contre équipement / bobine — soins internes effectués.', risque: 'Contusion / hématome membre.', cause: '- Encombrement autour du poste de travail.' }
    ],
    'Presque accident': [
      { lbl: 'Glissade / Trébuchement évité', desc: 'Glissade évitée près de la machine (présence de trace d\'huile / câble au sol).', risque: 'Risque de chute de plain-pied et blessure grave.', cause: '- Fuite d\'huile ou défaut de rangement au sol.' },
      { lbl: 'Chute d\'objet / bobine évitée', desc: 'Déséquilibre d\'une bobine / pièce évité sans dommage corporel.', risque: 'Risque d\'écrasement pied / membre.', cause: '- Calage ou arrimage insuffisant.' },
      { lbl: 'Presque collision chariot', desc: 'Croisement rapproché entre chariot élévateur et piéton dans l\'allée.', risque: 'Risque de heurt / écrasement piéton.', cause: '- Non-respect du traçage piéton ou visibilité réduite.' }
    ],
    'Réclamation': [
      { lbl: 'Éclairage insuffisant', desc: 'Réclamation opérateur concernant un manque d\'éclairage au poste.', risque: 'Fatigue visuelle et erreur de manipulation.', cause: '- Projecteur / tube LED défectueux.' },
      { lbl: 'Ergonomie / Poste de travail', desc: 'Réclamation concernant la posture ou l\'accès difficile aux commandes.', risque: 'Risque TMS (troubles musculo-squelettiques).', cause: '- Hauteur ou aménagement du poste inadapté.' },
      { lbl: 'Dotation / Remplacement EPI', desc: 'Demande de remplacement d\'EPI usé ou non adapté à la tâche.', risque: 'Exposition sans protection individuelle efficace.', cause: '- Usure normale ou stock poste insuffisant.' }
    ]
  };

function makeInlinePngXml(rId, docPrId, name, cxEmu, cyEmu) {
    return `<w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cxEmu}" cy="${cyEmu}"/><wp:docPr id="${docPrId}" name="${escXml(name)}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${docPrId}" name="${escXml(name)}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cxEmu}" cy="${cyEmu}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing>`;
  }

function buildOfficialDocxFromBody(docXml, extraMediaKeys) {
    if (typeof FO02_DOCX_BUNDLE === 'undefined' || !FO02_DOCX_BUNDLE.files) throw new Error('Modèle Word introuvable');
    const files = [];
    const mediaKeys = Array.isArray(extraMediaKeys) ? extraMediaKeys : ['logo'];
    let relsXml = new TextDecoder().decode(b64ToUint8(FO02_DOCX_BUNDLE.files['word/_rels/document.xml.rels']));
    let ctXml = new TextDecoder().decode(b64ToUint8(FO02_DOCX_BUNDLE.files['[Content_Types].xml']));
    if (!ctXml.includes('Extension="png"')) {
      ctXml = ctXml.replace('</Types>', '<Default Extension="png" ContentType="image/png"/></Types>');
    }
    let extraRels = '';
    mediaKeys.forEach((k, idx) => {
      const b64 = OFFICIAL_MEDIA_B64[k];
      if (!b64) return;
      const rId = 'rIdOff' + k;
      const mPath = 'word/media/off_' + k + '.png';
      files.push({ name: mPath, bytes: b64ToUint8(b64) });
      extraRels += `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/off_${k}.png"/>`;
    });
    relsXml = relsXml.replace('</Relationships>', extraRels + '</Relationships>');

    files.push({ name: 'word/document.xml', content: docXml });
    Object.keys(FO02_DOCX_BUNDLE.files).forEach(fname => {
      if (fname === 'word/_rels/document.xml.rels') {
        files.push({ name: fname, content: relsXml });
      } else if (fname === '[Content_Types].xml') {
        files.push({ name: fname, content: ctXml });
      } else {
        files.push({ name: fname, bytes: b64ToUint8(FO02_DOCX_BUNDLE.files[fname]) });
      }
    });
    return buildZip(files, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  }

function buildFo21DocxBlob(r) {
    if (typeof FO21_DOCX_BUNDLE === 'undefined') throw new Error('Modèle FO-21 introuvable');
    const ty = r.typologie || {};
    const pe = r.permisDetail || {};
    const ecRows = getFo21MajActionsForReport(r);
    const actList = ecRows.length ? ecRows.map(ec => [
      `${ec.machine} : ${ec.action || ec.desc}`,
      ec.src || getFo21ActionSource(ec),
      ec.nature === 'Amélioration' ? 'Amélioration' : 'Corrective',
      ec.bon || 'Attente',
      ec.resp || '—',
      ec.datePrevue ? fmtFrDate(ec.datePrevue) : '—',
      getFo21ActionEtat(ec)
    ]) : [[r.action || '—', r.source || 'Tournée SST', 'Corrective', r.bon || '—', r.resp || '—', '—', getFo21ActionEtat({ statut: r.etat, bon: r.bon })]];

    const scList = (r.scores || '').split(',').map(s => s.trim()).filter(Boolean);
    const repl = {
      '{{FO21_DATE}}': fmtFrDate(r.date),
      '{{FO21_ANIM}}': r.animateur || S.animateur,
      '{{FO21_HOR}}': r.horaire || '',
      '{{FO21_VISA}}': r.animateur || S.animateur,
      '{{AT}}': String(r.at || 0),
      '{{PAT}}': String(r.pat || 0),
      '{{SOINS}}': String(r.soins || 0),
      '{{PLAN}}': String(r.actPlan || 0),
      '{{REAL}}': String(r.actReal || 0),
      '{{NC}}': String((r.ncMaj || 0) + (r.ncMin || 0)),
      '{{MAJ}}': String(r.ncMaj || 0),
      '{{MIN}}': String(r.ncMin || 0),
      '{{T1}}': String(ty.matEnd || 0),
      '{{T2}}': String(ty.matManq || 0),
      '{{T3}}': String(ty.matInad || 0),
      '{{T4}}': String(ty.consManq || 0),
      '{{T5}}': String(ty.consNon || 0),
      '{{T6}}': String(ty.formManq || 0),
      '{{T7}}': String(ty.s5 || 0),
      '{{T8}}': String(ty.epiNon || 0),
      '{{T9}}': String(ty.epiInad || 0),
      '{{T10}}': String(ty.epiManq || 0),
      '{{P1}}': String(pe.feu || 0),
      '{{P2}}': String(pe.haut || 0),
      '{{P3}}': String(pe.chim || 0),
      '{{P4}}': String(pe.nett || 0),
      '{{P5}}': String(pe.recru || 0),
      '{{P6}}': String(pe.sens || 0),
      '{{P7}}': String(pe.derog || 0)
    };
    for (let i = 1; i <= 12; i++) {
      const raw = scList[i - 1] || '';
      const parts = raw.split(':');
      repl[`{{Z${i}}}`] = (parts[0] || '').trim() || '—';
      repl[`{{S${i}}}`] = (parts[1] || '').trim() || '—';
    }
    let docXml = FO21_DOCX_BUNDLE.docXml;
    // Une rangée par action, aucune n'est coupée ni oubliée.
    const [d1, f1] = rangeeDe(docXml, '{{A0_0}}'), rg = docXml.slice(d1, f1), cel = rg.match(/<w:tc>[\s\S]*?<\/w:tc>/g), av = rg.slice(0, rg.indexOf('<w:tc>')).replace(/<w:trHeight w:val="\d+"/, `<w:trHeight w:val="${Math.max(0, Math.floor(1304 / Math.max(4, actList.length)))}"`);
    const lgn = actList.concat(Array.from({ length: Math.max(0, 4 - actList.length) }, () => [55, 16, 15, 14, 16, 10, 10].map(n => '.'.repeat(n))));
    docXml = docXml.slice(0, d1) + lgn.map((row, i) => av + cel.map((c, k) => (c.match(/^<w:tc>\s*<w:tcPr>[\s\S]*?<\/w:tcPr>|^<w:tc>/) || ['<w:tc>'])[0] + (k === 0 && i < actList.length ? lignesTxt(row[0]) : [row[k] || '']).map(t => `<w:p><w:pPr><w:spacing w:before="20" w:after="20"/></w:pPr><w:r><w:rPr><w:sz w:val="17"/></w:rPr><w:t xml:space="preserve">${k === 0 && i < actList.length && t !== '—' ? '- ' : ''}${escXml(String(t))}</w:t></w:r></w:p>`).join('') + '</w:tc>').join('') + '</w:tr>').join('') + docXml.slice(f1);
    Object.keys(repl).forEach(k => {
      docXml = docXml.split(k).join(escXml(repl[k]));
    });
    const files = [{ name: 'word/document.xml', content: docXml }];
    Object.keys(FO21_DOCX_BUNDLE.files).forEach(fname => {
      files.push({ name: fname, bytes: b64ToUint8(FO21_DOCX_BUNDLE.files[fname]) });
    });
    return buildZip(files, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  }

function cleanFlashLieu(ec) {
    let z = String(ec.zone || 'IMACAB').trim();
    if (z.includes('(')) {
      const m = z.match(/\(([^()]+)\)/);
      z = m && m[1] ? m[1].split('—')[0].trim() : z.split('(')[0].trim();
    } else if (z.includes('—')) {
      z = z.split('—')[0].trim();
    }
    const mach = String(ec.machine || '').trim();
    const emp = String(ec.emplacement || '').trim();
    const parts = [];
    if (mach) parts.push(mach);
    if (emp && emp.toLowerCase() !== mach.toLowerCase()) parts.push(emp);
    if (z && z.toLowerCase() !== mach.toLowerCase()) parts.push('(' + z + ')');
    return parts.join(' — ').replace(' — (', ' (') || 'IMACAB';
  }

function buildFlashSstDocxBlob(ec) {
    const bundle = (typeof OFFICIAL_DOCX_BUNDLES !== 'undefined' && OFFICIAL_DOCX_BUNDLES.FLASH_SST) ? OFFICIAL_DOCX_BUNDLES.FLASH_SST : null;
    if (!bundle || !bundle.docXml || !bundle.files) throw new Error('Modèle officiel Flash SST introuvable');
    const enq = typeof findLinkedEnqueteForEcart === 'function' ? findLinkedEnqueteForEcart(ec) : null;
    const files = [];
    const extraRels = [];
    let relsXml = new TextDecoder().decode(b64ToUint8(bundle.files['word/_rels/document.xml.rels']));
    let ctXml = new TextDecoder().decode(b64ToUint8(bundle.files['[Content_Types].xml']));
    if (!ctXml.includes('Extension="png"')) ctXml = ctXml.replace('</Types>', '<Default Extension="png" ContentType="image/png"/></Types>');
    if (!ctXml.includes('Extension="jpg"')) ctXml = ctXml.replace('</Types>', '<Default Extension="jpg" ContentType="image/jpeg"/></Types>');
    if (!ctXml.includes('Extension="jpeg"')) ctXml = ctXml.replace('</Types>', '<Default Extension="jpeg" ContentType="image/jpeg"/></Types>');

    let p1Xml = '<w:p><w:pPr><w:jc w:val="center"/></w:pPr></w:p>';
    let p2Xml = '<w:p><w:pPr><w:jc w:val="center"/></w:pPr></w:p>';
    if (enq && enq.photoAvant) {
      const ext1 = enq.photoAvant.startsWith('data:image/png') ? 'png' : 'jpg';
      files.push({ name: `word/media/flash_p1.${ext1}`, bytes: dataUrlToUint8(enq.photoAvant) });
      extraRels.push(`<Relationship Id="rIdFlashP1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/flash_p1.${ext1}"/>`);
      p1Xml = `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="20" w:after="20"/></w:pPr><w:r>${makeDocxDrawingXml('rIdFlashP1', 82, 'Photo1', 3400000, 2150000)}</w:r></w:p>`;
    }
    const p2Src = (enq && enq.photoApres) ? enq.photoApres : (enq && enq.photoAvant2 ? enq.photoAvant2 : '');
    if (p2Src) {
      const ext2 = p2Src.startsWith('data:image/png') ? 'png' : 'jpg';
      files.push({ name: `word/media/flash_p2.${ext2}`, bytes: dataUrlToUint8(p2Src) });
      extraRels.push(`<Relationship Id="rIdFlashP2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/flash_p2.${ext2}"/>`);
      p2Xml = `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="20" w:after="20"/></w:pPr><w:r>${makeDocxDrawingXml('rIdFlashP2', 83, 'Photo2', 3400000, 2150000)}</w:r></w:p>`;
    }

    const cst = String(ec.desc || '').trim(), descTxt = risqueDe(ec) + (cst && !/^(exposition|risque)/i.test(cst) ? ' Constat : ' + cst : ec.cause ? ' Cause : ' + lignesTxt(ec.cause).join(' ; ') : '');
    const actTxt = ec.action || 'Mise en sécurité immédiate et action corrective engagée.';
    const lieuTxt = cleanFlashLieu(ec);
    const numTxt = ec.bon || (ec.id ? String(ec.id).replace(/^ec_/, '').slice(-8) : '—');

    const mes = lignesTxt(strictTxt(actTxt)), docXml0 = repeterPar(bundle.docXml, '{{MESURES}}', mes, mes.length > 1 ? '- ' : '');
    let docXml = docXml0;
    const repl = {
      '{{DATE}}': escXml(fmtFrDate(ec.date)),
      '{{HEURE}}': escXml(ec.shift || '—'),
      '{{NUM}}': escXml(numTxt),
      '{{LIEU}}': escXml(lieuTxt),
      '{{DESC}}': escXml(descTxt),
      '{{PHOTO1_XML}}': p1Xml,
      '{{PHOTO2_XML}}': p2Xml
    };
    Object.keys(repl).forEach(k => {
      docXml = docXml.split(k).join(repl[k]);
    });

    if (extraRels.length) relsXml = relsXml.replace('</Relationships>', extraRels.join('') + '</Relationships>');
    files.push({ name: 'word/document.xml', content: docXml });
    Object.keys(bundle.files).forEach(fname => {
      if (fname === 'word/_rels/document.xml.rels') files.push({ name: fname, content: relsXml });
      else if (fname === '[Content_Types].xml') files.push({ name: fname, content: ctXml });
      else files.push({ name: fname, bytes: b64ToUint8(bundle.files[fname]) });
    });
    return buildZip(files, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  }

function getBilanMetrics() {
    const per = bilanState.per;
    const curM = TODAY.slice(0, 7);
    const filt = arr =>per === 'month' ? (arr || []).filter(x => (x.date || '').slice(0, 7) === curM) : (arr || []);
    const tour = filt(db.tournees);
    const org = filt(db.organes);
    const pal = filt(db.palans);
    const ecAll = filt(db.ecarts);
    const ecOpen = ecAll.filter(x =>x.statut !== 'Réalisé');
    const ecClose = ecAll.filter(x =>x.statut === 'Réalisé');
    const majOpen = ecOpen.filter(x => (x.gravite || inferGravite(x.critCat, x.organe)) === 'MAJ');
    const minOpen = ecOpen.filter(x => (x.gravite || inferGravite(x.critCat, x.organe)) === 'MIN');
    const avgT = tour.length ? Math.round(tour.reduce((s, x) =>s + x.pct, 0) / tour.length) : 0;
    const avgO = org.length ? Math.round(org.reduce((s, x) =>s + x.pct, 0) / org.length) : 0;
    const avgP = pal.length ? Math.round(pal.reduce((s, x) =>s + x.pct, 0) / pal.length) : 0;
    const tauxClot = ecAll.length ? Math.round(ecClose.length * 100 / ecAll.length) : 100;
    return { per, curM, tour, org, pal, ecAll, ecOpen, ecClose, majOpen, minOpen, avgT, avgO, avgP, tauxClot };
  }

function buildBilanPptx() {
    const m = getBilanMetrics();
    const isExt = bilanState.pub === 'externe';
    const slidesData = [
      {
        title: 'Bilan QHSE Mensuel — Filière Énergie',
        lines: [
          `IMACAB • ${m.per === 'month' ? 'Décembre 2026' : 'Cumul Global'}`,
          isExt ? 'Présentation Externe' : 'Animateur HSE : ' + S.animateur,
          `Généré le ${fmtFrDate(TODAY)}`
        ]
      },
      {
        title: 'Synthèse Globale SST',
        lines: [
          `• Écarts clôturés : ${m.ecClose.length} | Écarts ouverts : ${m.ecOpen.length} (Taux : ${m.tauxClot}%)`,
          `• Écarts MAJ ouverts : ${m.majOpen.length} | MIN ouverts : ${m.minOpen.length}`,
          `• Moyenne Tournées SST : ${m.avgT}% (${m.tour.length} fiche(s))`,
          `• Organes de sécurité : ${m.avgO}% | Palans : ${m.avgP}%`
        ]
      },
      {
        title: "Points d'attention & Plan d'Action",
        lines: m.ecOpen.length ? m.ecOpen.slice(0, 7).map(ec => {
          const g = ec.gravite || inferGravite(ec.critCat, ec.organe);
          const b = isExt ? '' : (ec.bon ? ` [Bon ${ec.bon}]` : ' [Attente Bon]');
          return `• [${g}] ${ec.zone} - ${ec.machine} : ${ec.emplacement || ec.desc}${b}`;
        }) : ['• Aucun écart ouvert']
      },
      {
        title: 'Merci pour votre attention',
        lines: [isExt ? 'IMACAB • Filière Énergie' : S.animateur + ' — Animateur HSE IMACAB']
      }
    ];

    const makeSlideXml = (s, idx) => {
      const isBookend = idx === 0 || idx === slidesData.length - 1;
      const bg = isBookend ? '065F46' : 'FFFFFF';
      const titleCol = isBookend ? 'FFFFFF' : '065F46';
      const bodyCol = isBookend ? 'E2E8F0' : '1E293B';
      const paras = s.lines.map(ln => `<a:p><a:r><a:rPr lang="fr-FR" sz="1800"><a:solidFill><a:srgbClr val="${bodyCol}"/></a:solidFill></a:rPr><a:t>${escXml(ln)}</a:t></a:r></a:p>`).join('');
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="${bg}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp><p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="609600" y="457200"/><a:ext cx="7924800" cy="914400"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="fr-FR" sz="2800" b="1"><a:solidFill><a:srgbClr val="${titleCol}"/></a:solidFill></a:rPr><a:t>${escXml(s.title)}</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:sp><p:nvSpPr><p:cNvPr id="3" name="Body"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="609600" y="1524000"/><a:ext cx="7924800" cy="4572000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/>${paras}</p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`;
    };

    const sldOverrides = slidesData.map((_, i) => `<Override PartName="/ppt/slides/slide${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join('');
    const sldIds = slidesData.map((_, i) => `<p:sldId id="${256+i}" r:id="rId${i+1}"/>`).join('');
    const presRels = slidesData.map((_, i) => `<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${i+1}.xml"/>`).join('');
    const files = [
      { name: '[Content_Types].xml', content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>${sldOverrides}</Types>` },
      { name: '_rels/.rels', content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>` },
      { name: 'ppt/presentation.xml', content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:sldIdLst>${sldIds}</p:sldIdLst><p:sldSz cx="9144000" cy="6858000" type="screen4x3"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>` },
      { name: 'ppt/_rels/presentation.xml.rels', content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${presRels}</Relationships>` },
      ...slidesData.map((s, i) => ({ name: `ppt/slides/slide${i+1}.xml`, content: makeSlideXml(s, i) }))
    ];
    const blob = buildZip(files);
    triggerDownload(blob, `Bilan_QHSE_IMACAB_Energie_${TODAY}.pptx`);
    showToast('Présentation PowerPoint (.pptx) téléchargée');
  }

let liensSurs = false;
function findLinkedEnqueteForEcart(ec) {
    if (!ec) return null;
    if (ec.enqueteId) {
      const byId = (db.enquetes || []).find(enq => enq.id === ec.enqueteId);
      if (byId) return byId;
    }
    const byArr = (db.enquetes || []).find(enq => Array.isArray(enq.ecartIds) && enq.ecartIds.includes(ec.id));
    if (byArr) return byArr;
    const byRev = (db.enquetes || []).find(enq => enq.ecartId && enq.ecartId === ec.id);
    if (byRev) return byRev;
    if (ec.seul || liensSurs) return null;
    const bonClean = String(ec.bon || '').trim();
    const machNorm = normMach(ec.machine || '');
    const ecTxt = [ec.emplacement, ec.organe, ec.desc, ec.action].filter(Boolean).join(' ').toLowerCase();
    const sameBonCands = bonClean ? (db.enquetes || []).filter(enq => {
      const enqBon = String(enq.bon || '').trim();
      const enqZoneNorm = normMach(String(enq.zone || '').replace(/\([^)]*\)/g, ''));
      const sameMach = !machNorm || normMach(enq.zone || '').includes(machNorm) || enqZoneNorm === machNorm;
      return enqBon === bonClean && sameMach;
    }) : [];
    if (sameBonCands.length === 1) {
      const cand = sameBonCands[0];
      const sameBonEcs = (db.ecarts || []).filter(x => String(x.bon || '').trim() === bonClean && normMach(x.machine || '') === machNorm);
      if (sameBonEcs.length <= 1) return cand;
      const candTxt = [cand.zone, cand.desc, ...(cand.actions || []).map(a => a.action)].join(' ').toLowerCase();
      if (ec.emplacement && candTxt.includes(ec.emplacement.toLowerCase())) return cand;
      return null;
    }
    if (sameBonCands.length > 1) {
      return sameBonCands.find(cand => {
        const candTxt = [cand.zone, cand.desc, ...(cand.actions || []).map(a => a.action)].join(' ').toLowerCase();
        return ec.emplacement ? candTxt.includes(ec.emplacement.toLowerCase()) : candTxt.includes(ecTxt.slice(0, 14));
      }) || null;
    }
    const dateCands = machNorm ? (db.enquetes || []).filter(enq => normMach(enq.zone || '').includes(machNorm) && enq.date === (ec.fo02Date || ec.date)) : [];
    if (dateCands.length === 1) {
      const sameDateEcs = (db.ecarts || []).filter(x => normMach(x.machine || '') === machNorm && (x.fo02Date || x.date) === (ec.fo02Date || ec.date));
      if (sameDateEcs.length <= 1) return dateCands[0];
    }
    return dateCands.find(cand => {
      const candTxt = [cand.zone, cand.desc].join(' ').toLowerCase();
      return ec.emplacement ? candTxt.includes(ec.emplacement.toLowerCase()) : false;
    }) || (db.enquetes || []).find(enq => ec.emplacement && enq.date === (ec.fo02Date || ec.date) && normPlainTxt(enq.zone) === normPlainTxt(ec.emplacement)) || null;
  }

function findLinkedEcartsForEnquete(enq) {
    if (!enq) return [];
    const idSet = new Set(Array.isArray(enq.ecartIds) ? enq.ecartIds : []);
    if (enq.ecartId) idSet.add(enq.ecartId);
    const matches = (db.ecarts || []).filter(ec => idSet.has(ec.id) || ec.enqueteId === enq.id);
    if (matches.length) return matches;
    const one = findLinkedEcartForEnquete(enq);
    if (one) return [one];
    return (db.ecarts || []).filter(ec => (findLinkedEnqueteForEcart(ec) || {}).id === enq.id);
  }

function findLinkedEcartForEnquete(enq) {
    if (!enq) return null;
    if (Array.isArray(enq.ecartIds) && enq.ecartIds.length) {
      const byArr = (db.ecarts || []).find(ec => enq.ecartIds.includes(ec.id));
      if (byArr) return byArr;
    }
    if (enq.ecartId) {
      const byDirect = (db.ecarts || []).find(ec => ec.id === enq.ecartId);
      if (byDirect) return byDirect;
    }
    const byLink = (db.ecarts || []).find(ec => ec.enqueteId === enq.id);
    if (byLink) return byLink;
    if (liensSurs) return null;
    const bonClean = String(enq.bon || '').trim();
    const zNorm = normMach(enq.zone || '');
    const enqTxt = [enq.zone, enq.desc, ...(enq.actions || []).map(a => a.action)].join(' ').toLowerCase();
    const sameBonCands = bonClean ? (db.ecarts || []).filter(ec => {
      const mNorm = normMach(ec.machine || '');
      return String(ec.bon || '').trim() === bonClean && (!mNorm || zNorm.includes(mNorm));
    }) : [];
    if (sameBonCands.length === 1) return sameBonCands[0];
    if (sameBonCands.length > 1) {
      return sameBonCands.find(ec => ec.emplacement && enqTxt.includes(ec.emplacement.toLowerCase())) || null;
    }
    const dateCands = (db.ecarts || []).filter(ec => {
      const mNorm = normMach(ec.machine || '');
      return mNorm && zNorm.includes(mNorm) && (ec.fo02Date || ec.date) === enq.date;
    });
    if (dateCands.length === 1) return dateCands[0];
    return dateCands.find(ec => ec.emplacement && enqTxt.includes(ec.emplacement.toLowerCase())) || null;
  }

function dataUrlToUint8(dataUrl) {
    const b64 = String(dataUrl || '').split(',')[1] || '';
    return b64ToUint8(b64);
  }

function makeDocxDrawingXml(rId, docPrId, name, cx, cy) {
    return `<w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${docPrId}" name="${escXml(name)}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${docPrId}" name="${escXml(name)}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rId}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing>`;
  }

function formatPreuveCanalInfo(enq, ec) {
    const txt = ((enq.desc || '') + ' ' + (enq.causes || '') + ' ' + (ec ? (ec.critCat + ' ' + ec.organe + ' ' + ec.cause + ' ' + ec.desc) : '')).toLowerCase();
    const isTechByContent = /arrêt d'urgence|interrupteur|shunt|organe|capteur|fin de course|câble|prise|électri|armoire|palan|moteur|spark|fuite/.test(txt);
    const is5SByContent = /garde-corps|barrière|grille|peinture|traçage|5s|propreté|rétention/.test(txt);
    const is5S = !isTechByContent && ((enq.canal === 'Agent 5S') || (ec && ec.canal === 'Agent 5S') || is5SByContent);
    if (is5S) {
      const part5s = (enq.participants || []).find(p => /^agent\s*5s$/i.test((p.qualite || '').trim()) && (p.nom || '').trim());
      const nom5s = part5s ? part5s.nom.trim() : '';
      return { label: 'Agent 5S :', value: nom5s || '________________________' };
    }
    const agTech = getAgentTechniqueForMachine(enq.zone || (ec ? ec.machine : ''));
    return { label: 'Agent Technique :', value: (agTech && agTech !== 'Agent Technique') ? agTech : 'Maintenance' };
  }

function buildPreuveAvantApresDocxBlob(enq, numLabel) {
    const ec = findLinkedEcartForEnquete(enq);
    const lies = findLinkedEcartsForEnquete(enq), isSolde = lies.length ? lies.every(x => x.statut === 'Réalisé') : (enq.actions || []).length > 0 && enq.actions.every(a => Boolean(a.dateReal));
    const dateReal = (ec && ec.dateReal) || ((enq.actions || []).find(a =>a.dateReal)?.dateReal) || '';
    const causesL = lignesTxt(strictTxt(enq.causes, 'cause')), acts = (enq.actions || []).filter(a => a && a.action); if (!acts.length && ec) acts.push({ action: ec.action, resp: ec.resp, bon: ec.bon, datePrevue: ec.datePrevue, dateReal });
    const bons = [...new Set(acts.map(a => a.bon).filter(Boolean).concat(acts.some(a => a.bon) ? [] : enq.bon || []))], meme = k => new Set(acts.map(a => a[k] || '')).size < 2;
    const canalInfo = formatPreuveCanalInfo(enq, ec);

    const repl = {
      '{{CHK_INC}}': enq.type === 'Incident' ? '☒' : '☐',
      '{{CHK_PAT}}': enq.type === 'Presque accident' ? '☒' : '☐',
      '{{CHK_NC}}': enq.type === 'NC SST' ? '☒' : '☐',
      '{{CHK_REC}}': enq.type === 'Réclamation' ? '☒' : '☐',
      '{{DATE}}': fmtFrDate(enq.date),
      '{{EMETTEUR}}': enq.emetteur || S.animateur,
      '{{ZONE}}': enq.zone || '',
      '{{DESC}}': enq.desc || ''
    };

    // Start from official IMACAB FO-02 Word template (real logo + header + Date/Émetteur/Zone/Description)
    let docXml = logoFixe(FO02_DOCX_BUNDLE.docXml);
    const descMarker = '{{DESC}}</w:t></w:r></w:p>';
    const descIdx = docXml.indexOf(descMarker);
    const sectIdx = docXml.lastIndexOf('<w:sectPr');

    const files = [];
    const extraRels = [];
    // Un tableau par fiche, une rangée de photos par composant : sa photo, le mot AVANT ou APRÈS, sa propre date.
    const lignes = (enq.composants && enq.composants.length ? enq.composants : [{ ...enq, photoAvantDate: enq.photoAvantDate || enq.date }]), multi = lignes.length > 1; let nImg = 0;
    const centre = (t, o = {}) => `<w:p><w:pPr><w:keepNext/><w:jc w:val="center"/><w:spacing w:before="${o.sb || 0}" w:after="${o.sa || 0}"/></w:pPr><w:r><w:rPr>${o.b ? '<w:b/>' : ''}<w:sz w:val="${o.sz || 18}"/><w:color w:val="${o.c || '334155'}"/></w:rPr><w:t xml:space="preserve">${escXml(t)}</w:t></w:r></w:p>`;
    const image = (d, w, h) => { const n = ++nImg, x = d.startsWith('data:image/png') ? 'png' : 'jpg', id = 'rIdPv' + n; files.push({ name: `word/media/preuve${n}.${x}`, bytes: dataUrlToUint8(d) }); extraRels.push(`<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/preuve${n}.${x}"/>`); return `<w:p><w:pPr><w:keepNext/><w:jc w:val="center"/><w:spacing w:before="40" w:after="30"/></w:pPr><w:r>${makeDocxDrawingXml(id, 700 + n, 'Preuve' + n, w, h)}</w:r></w:p>`; };
    const boite = (o, k, deux) => { const t = (enq.tailles || {})[o[k]], r = t ? t[0] / t[1] : 4 / 3, H = multi ? (lignes.length < 4 ? 1300000 : 1500000) : deux ? 1850000 : 2325000, W = 3100000, h = Math.min(H, W / r); return [Math.round(h * r), Math.round(h)]; };
    const cote = (o, k, nom, date, c) => { const l = [k, k + '2'].filter(x => o[x]); return (l.length ? l.map(x => image(o[x], ...boite(o, x, l.length > 1))).join('') : centre(k === 'photoAvant' ? '(Aucune photo Avant)' : '(Photo Après en attente)', { c: '94A3B8', sb: 240, sa: 240 })) + centre(nom, { b: 1, c, sz: 19 }) + centre(date ? fmtFrDate(date) : '—', { sa: 50 }); };
    const tc = (x, o = {}) => `<w:tc><w:tcPr><w:tcW w:w="${o.span ? 10500 : 5250}" w:type="dxa"/>${o.span ? '<w:gridSpan w:val="2"/>' : ''}${o.fill ? `<w:shd w:val="clear" w:fill="${o.fill}"/>` : ''}<w:vAlign w:val="${o.va || 'center'}"/></w:tcPr>${x}</w:tc>`;
    const tr = x => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${x}</w:tr>`;
    const paire = o => tr(tc(cote(o, 'photoAvant', 'AVANT', o.photoAvant ? o.photoAvantDate : '', '991B1B')) + tc(cote(o, 'photoApres', 'APRÈS', o.photoApres ? o.photoApresDate : '', '166534')));

    const kvLine = (lbl, val) => `<w:p><w:pPr><w:spacing w:after="50"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="19"/></w:rPr><w:t xml:space="preserve">${escXml(lbl)} </w:t></w:r><w:r><w:rPr><w:sz w:val="19"/></w:rPr><w:t>${escXml(val)}</w:t></w:r></w:p>`;

    const uni = meme('resp') && meme('bon') && meme('datePrevue') && meme('dateReal');
    const puce = l => `<w:p><w:pPr><w:spacing w:after="30"/><w:ind w:left="200" w:hanging="160"/></w:pPr><w:r><w:rPr><w:sz w:val="19"/></w:rPr><w:t xml:space="preserve">- ${escXml(l)}</w:t></w:r></w:p>`;
    const sous = (t, h) => t ? `<w:p><w:pPr><w:spacing w:before="${h ? 60 : 0}" w:after="70"/><w:ind w:left="${h ? 0 : 200}"/></w:pPr><w:r><w:rPr><w:sz w:val="17"/><w:color w:val="334155"/></w:rPr><w:t xml:space="preserve">${escXml(t)}</w:t></w:r></w:p>` : '';
    const suivi = a => [a.resp && 'Responsable : ' + a.resp, a.bon && (/^(sans|trait|cl[oô]tur)/i.test(a.bon) ? 'Clôturé sans bon' : 'Bon ' + a.bon), a.datePrevue && 'Prévue le ' + fmtFrDate(a.datePrevue), 'Réalisée le ' + (a.dateReal ? fmtFrDate(a.dateReal) : '—')].filter(Boolean).join('  |  ');
    const bodyProofXml = `
      <w:p><w:pPr><w:spacing w:before="80" w:after="60"/></w:pPr>
        <w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t xml:space="preserve">N° Fiche : </w:t></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t xml:space="preserve">${escXml(numLabel || 'FO02')}   |   </w:t></w:r>
        <w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t xml:space="preserve">N° Bon : </w:t></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t xml:space="preserve">${escXml(bons.join(' / ') || 'Attente Bon')}   |   </w:t></w:r>
        <w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t xml:space="preserve">Statut : </w:t></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>${escXml(isSolde ? 'Réalisé / Soldé' : multi ? `${lignes.filter(o => o.solde).length} sur ${lignes.length} réalisés` : /\d{3,}/.test(bons.join(' ')) ? 'Planifié' : 'Attente bon')}</w:t></w:r>
      </w:p>
      <w:p><w:pPr><w:spacing w:after="100"/></w:pPr>
        <w:r><w:rPr><w:b/><w:sz w:val="19"/></w:rPr><w:t xml:space="preserve">${escXml(canalInfo.label)} </w:t></w:r><w:r><w:rPr><w:sz w:val="19"/></w:rPr><w:t>${escXml(canalInfo.value)}</w:t></w:r>
      </w:p>
      <w:tbl>
        <w:tblPr><w:tblW w:w="10500" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="6" w:color="0F172A"/><w:bottom w:val="single" w:sz="6" w:color="0F172A"/><w:left w:val="single" w:sz="6" w:color="0F172A"/><w:right w:val="single" w:sz="6" w:color="0F172A"/><w:insideH w:val="single" w:sz="6" w:color="0F172A"/><w:insideV w:val="single" w:sz="6" w:color="0F172A"/></w:tblBorders></w:tblPr>
        <w:tblGrid><w:gridCol w:w="5250"/><w:gridCol w:w="5250"/></w:tblGrid>
        ${multi ? lignes.map((o, i) => { const a = o.action || {}; return tr(tc(`<w:p><w:pPr><w:keepNext/><w:spacing w:before="50" w:after="50"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="21"/><w:color w:val="0F172A"/></w:rPr><w:t xml:space="preserve">${i + 1}. ${escXml(o.nom)}</w:t></w:r><w:r><w:rPr><w:b/><w:sz w:val="18"/><w:color w:val="${o.solde ? '166534' : 'B45309'}"/></w:rPr><w:t xml:space="preserve">   ${o.solde ? 'Réalisé' : 'En cours'}</w:t></w:r></w:p>`, { span: 1, fill: 'E2E8F0' })) + paire(o) + tr(tc(kvLine('Cause :', '') + (o.causes || []).map(puce).join(''), { va: 'top' }) + tc(kvLine('Action :', '') + lignesTxt(strictTxt(a.action)).map(puce).join('') + sous(suivi(a)), { va: 'top' })); }).join('') : paire(lignes[0]) + tr(
          tc(kvLine(causesL.length > 1 ? 'Causes :' : 'Cause :', causesL.length ? '' : '—') + causesL.map(l => puce(l)).join(''), { va: 'top' }) +
          tc(kvLine(acts.length > 1 ? 'Actions :' : 'Action :', acts.length ? '' : '—') + acts.map(a => lignesTxt(strictTxt(a.action)).map(l => puce(l)).join('') + (uni ? '' : sous(suivi(a)))).join('') + (uni && acts.length ? sous(suivi(acts[0]), 1) : ''), { va: 'top' }))}
      </w:tbl>
    `;

    if (descIdx !== -1 && sectIdx !== -1 && sectIdx >descIdx) {
      docXml = docXml.slice(0, descIdx + descMarker.length) + bodyProofXml + docXml.slice(sectIdx);
    }

    Object.keys(repl).forEach(k => {
      docXml = docXml.split(k).join(escXml(repl[k]));
    });

    files.push({ name: 'word/document.xml', content: docXml });
    Object.keys(FO02_DOCX_BUNDLE.files).forEach(fname => {
      if (fname === 'word/_rels/document.xml.rels') {
        let relsXml = new TextDecoder().decode(b64ToUint8(FO02_DOCX_BUNDLE.files[fname]));
        if (extraRels.length) relsXml = relsXml.replace('</Relationships>', extraRels.join('') + '</Relationships>');
        files.push({ name: fname, content: relsXml });
      } else if (fname === '[Content_Types].xml') {
        let ctXml = new TextDecoder().decode(b64ToUint8(FO02_DOCX_BUNDLE.files[fname]));
        if (!ctXml.includes('Extension="png"')) ctXml = ctXml.replace('</Types>', '<Default Extension="png" ContentType="image/png" /></Types>');
        if (!ctXml.includes('Extension="jpg"')) {
          ctXml = ctXml.replace('</Types>', '<Default Extension="jpg" ContentType="image/jpeg" /></Types>');
        }
        files.push({ name: fname, content: ctXml });
      } else {
        files.push({ name: fname, bytes: b64ToUint8(FO02_DOCX_BUNDLE.files[fname]) });
      }
  });

    return buildZip(files, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  }

function buildFo04DocxBlob(rec) {
    if (typeof FO02_DOCX_BUNDLE === 'undefined') throw new Error('Modèle Word introuvable');
    const p = (txt, opts = {}) => `<w:p><w:pPr>${opts.jc ? `<w:jc w:val="${opts.jc}"/>` : ''}<w:spacing w:before="${opts.sb||30}" w:after="${opts.sa||30}"/></w:pPr><w:r><w:rPr>${opts.b?'<w:b/>':''}${opts.u?'<w:u w:val="single"/>':''}${opts.color?`<w:color w:val="${opts.color}"/>`:''}<w:sz w:val="${opts.sz||19}"/></w:rPr><w:t xml:space="preserve">${escXml(String(txt || ''))}</w:t></w:r></w:p>`;
    const cell = (innerXml, w, opts = {}) => `<w:tc><w:tcPr>${w?`<w:tcW w:w="${w}" w:type="dxa"/>`:''}${opts.fill?`<w:shd w:val="clear" w:color="auto" w:fill="${opts.fill}"/>`:''}<w:vAlign w:val="${opts.va||'top'}"/></w:tcPr>${innerXml}</w:tc>`;
    const tblBorders = `<w:tblBorders><w:top w:val="single" w:sz="6" w:color="0F172A"/><w:bottom w:val="single" w:sz="6" w:color="0F172A"/><w:left w:val="single" w:sz="6" w:color="0F172A"/><w:right w:val="single" w:sz="6" w:color="0F172A"/><w:insideH w:val="single" w:sz="4" w:color="334155"/><w:insideV w:val="single" w:sz="4" w:color="334155"/></w:tblBorders>`;
    const fo04Logo = (typeof OFFICIAL_MEDIA_B64 !== 'undefined' && OFFICIAL_MEDIA_B64.logo) ? `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="0"/></w:pPr><w:r>${makeDocxDrawingXml('rIdOfflogo', 401, 'Logo', 1350000, 420000)}</w:r></w:p>` : (p('imacab', {b:1, sz:28, color:'1E3A8A', jc:'center'}) + p('Usine câbles', {sz:15, jc:'center'}));
    const hdrTbl = (pg) => `<w:tbl><w:tblPr><w:tblW w:w="10400" w:type="dxa"/>${tblBorders}</w:tblPr><w:tblGrid><w:gridCol w:w="2000"/><w:gridCol w:w="5800"/><w:gridCol w:w="2600"/></w:tblGrid><w:tr>
      ${cell(fo04Logo, 2000, {va:'center'})}
      ${cell(p("Rapport CHS sur les circonstances de l'accident du travail, de la maladie professionnelle ou à caractère professionnel", {b:1, sz:20, jc:'center'}), 5800, {va:'center'})}
      ${cell(p('PS-01/FO-04', {b:1, sz:17}) + p('Version : 03', {sz:16}) + p('Date de màj : 01/07/2024', {sz:16}) + p(`Page : ${pg}`, {sz:16}), 2600, {va:'center'})}
    </w:tr></w:tbl>`;

    const causesLines = (rec.causes || '').split(/\r?\n/).map(s =>s.replace(/^\s*[-•]\s*/, '').trim()).filter(Boolean);
    while (causesLines.length < 4) causesLines.push('');
    const dispRows = [...(rec.dispositions || [])];
    while (dispRows.length < 4) dispRows.push({ action: '', resp: '', datePrevue: '', dateFin: '' });
    const comRows = [...(rec.comite || [])];
    while (comRows.length < 4) comRows.push({ nom: '', qualite: '' });

    const bodyXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
<w:body>
  ${hdrTbl('1/2')}
  ${p(`Date de l'enquête : ${fmtFrDate(rec.dateEnquete)}`, {b:1, sb:100})}
  ${p("L'employeur :", {b:1, u:1, sb:80})}
  ${p(`Nom ou raison sociale de l'entreprise : ${rec.empNom || 'IMACAB'}`)}
  ${p(`Adresse de l'établissement : ${rec.empAdr || 'Bd. Ahl loghlam Q.I Sidi Moumen 20630 Casablanca'}`)}
  ${p(`Tél : ${rec.empTel || '+212(05)22 76 40 00/20/40'}`)}
  ${p(`Nature de l'activité : ${rec.empAct || 'Fabrication des câbles électriques'}`)}

  ${p("La victime :", {b:1, u:1, sb:80})}
  ${p(`Nom et prénom : ${rec.vicNom || '............................................'}          Matricule : ${rec.vicMat || '....................'}`)}
  ${p(`Nationalité : ${rec.vicNat || 'Marocain'}          Date et lieu de naissance le : ${fmtFrDate(rec.vicDnais) || '................'}  à : ${rec.vicLnais || '................'}          Sexe : M ${rec.vicSexe==='M'?'':'☐'}   F ${rec.vicSexe==='F'?'':'☐'}`)}
  ${p(`Date d'embauche : ${fmtFrDate(rec.vicDemb) || '....................'}          Poste occupé : ${rec.vicPoste || 'Opérateur'}`)}
  ${p(`Service/Filière : ${rec.vicService || '................................'}          Ancienneté dans le poste : ${rec.vicAnc || '....................'}`)}
  ${p("Si la victime est un salarié mis à disposition par une entreprise extérieure ou une entreprise de travail temporaire :", {sz:17})}
  ${p(`Nom ou raison sociale de l'Entreprise : ${rec.isExt ? (rec.extNom||'') : '....................................................'}`)}
  ${p(`Activité économique : ${rec.isExt ? (rec.extAct||'') : '................................'}     Adresse : ${rec.isExt ? (rec.extAdr||'') : '........................'}     Téléphone : ${rec.isExt ? (rec.extTel||'') : '................'}`)}

  ${p("L'accident :", {b:1, u:1, sb:80})}
  ${p(`Date : ${fmtFrDate(rec.accDate)}          Heure : ${rec.accHeure || '............'}          Lieu de l'accident : ${rec.accLieu || '................................'}`)}
  ${p(`Type d'accident :     ${rec.accType==='Trajet' ? ' Trajet     ☐ Travail' : '☐ Trajet      Travail'}`)}
  ${p("Circonstances détaillées de l'accident :", {b:1})}
  ${p(rec.accCirc || '........................................................................................................................')}
  ${p("Nature, situation et conséquences des lésions causées par l'accident :", {b:1})}
  ${p(rec.accLes || '........................................................................................................................')}

  ${p("Maladie professionnelle ou à caractère professionnel :", {b:1, u:1, sb:80})}
  ${p(`Date d'affectation ou de constatation de la maladie : ${rec.isMp ? fmtFrDate(rec.mpDate) : '................................................'}`)}
  ${p(`Le travail ayant causé la maladie : ${rec.isMp ? (rec.mpTrav||'') : '................................................................'}`)}
  ${p(`Les conséquences de la maladie : ${rec.isMp ? (rec.mpCons||'') : '................................................................'}`)}

  <w:tbl><w:tblPr><w:tblW w:w="10400" w:type="dxa"/>${tblBorders}</w:tblPr><w:tblGrid><w:gridCol w:w="2600"/><w:gridCol w:w="7800"/></w:tblGrid>
    <w:tr>${cell(p('Premiers soins', {b:1, sz:18}), 2600)}${cell(p(`Heure : ${rec.psHeure||'............'}          Par qui : ${rec.psQui||'................................'}`, {sz:18}), 7800)}</w:tr>
    <w:tr>${cell(p("Transport de l'accidenté", {b:1, sz:18}), 2600)}${cell(p(`Heure : ${rec.trHeure||'........'}   Comment : ${rec.trCom||'............'}   Par qui : ${rec.trQui||'............'}   Où : ${rec.trOu||'................'}`, {sz:18}), 7800)}</w:tr>
    <w:tr>${cell(p('Arrêt de travail', {b:1, sz:18}), 2600)}${cell(p(`Durée : ${String(rec.arretJours||0).padStart(2,'0')} js                    Sans arrêt : ${rec.sansArret?'':'☐'}`, {sz:18}), 7800)}</w:tr>
    <w:tr>${cell(p('Témoins', {b:1, sz:18}), 2600)}${cell(p(`Nom(s) et fonction(s) : ${rec.temoins||'................................................................'}`, {sz:18}), 7800)}</w:tr>
  </w:tbl>

  <w:p><w:r><w:br w:type="page"/></w:r></w:p>

  ${hdrTbl('2/2')}
  ${p("Résultat de l'enquête réalisée par le comité d'hygiène et de sécurité :", {b:1, u:1, sb:100})}
  ${p("Analyse des causes de l'accident ou de la maladie professionnelle :", {b:1})}
  ${causesLines.map(c =>p(`- ${c || '................................................................................................................'}`)).join('')}

  ${p("Dispositions prises pour éviter un accident similaire :", {b:1, u:1, sb:100})}
  <w:tbl><w:tblPr><w:tblW w:w="10400" w:type="dxa"/>${tblBorders}</w:tblPr><w:tblGrid><w:gridCol w:w="4800"/><w:gridCol w:w="2200"/><w:gridCol w:w="1700"/><w:gridCol w:w="1700"/></w:tblGrid>
    <w:tr>${cell(p('Actions mises en place', {b:1, sz:18, jc:'center'}), 4800, {fill:'F1F5F9'})}${cell(p('Responsable', {b:1, sz:18, jc:'center'}), 2200, {fill:'F1F5F9'})}${cell(p('Date prévue', {b:1, sz:18, jc:'center'}), 1700, {fill:'F1F5F9'})}${cell(p('Date Fin', {b:1, sz:18, jc:'center'}), 1700, {fill:'F1F5F9'})}</w:tr>
    ${dispRows.map(d => `<w:tr>${cell(p(d.action, {sz:18}), 4800)}${cell(p(d.resp, {sz:18}), 2200)}${cell(p(fmtFrDate(d.datePrevue), {sz:18}), 1700)}${cell(p(fmtFrDate(d.dateFin), {sz:18}), 1700)}</w:tr>`).join('')}
  </w:tbl>

  <w:p/>
  <w:tbl><w:tblPr><w:tblW w:w="10400" w:type="dxa"/>${tblBorders}</w:tblPr><w:tblGrid><w:gridCol w:w="7600"/><w:gridCol w:w="2800"/></w:tblGrid>
    <w:tr>${cell(p("Taux de l'incapacité temporaire fixé par le médecin", {b:1, sz:18}), 7600)}${cell(p(rec.tauxTemp || '', {sz:18}), 2800)}</w:tr>
    <w:tr>${cell(p("Taux de l'incapacité permanente", {b:1, sz:18}), 7600)}${cell(p(rec.tauxPerm || '', {sz:18}), 2800)}</w:tr>
  </w:tbl>

  ${p("Nom, qualité et signature des membres du comité ayant réalisé l'enquête :", {b:1, sb:100})}
  <w:tbl><w:tblPr><w:tblW w:w="10400" w:type="dxa"/>${tblBorders}</w:tblPr><w:tblGrid><w:gridCol w:w="3600"/><w:gridCol w:w="3600"/><w:gridCol w:w="3200"/></w:tblGrid>
    <w:tr>${cell(p('Nom', {b:1, sz:18, jc:'center'}), 3600, {fill:'F1F5F9'})}${cell(p('Qualité', {b:1, sz:18, jc:'center'}), 3600, {fill:'F1F5F9'})}${cell(p('Signature', {b:1, sz:18, jc:'center'}), 3200, {fill:'F1F5F9'})}</w:tr>
    ${comRows.map(m => `<w:tr>${cell(p(m.nom, {sz:18}), 3600)}${cell(p(m.qualite, {sz:18}), 3600)}${cell(p(' ', {sz:24}), 3200)}</w:tr>`).join('')}
  </w:tbl>

  <w:p/>
  <w:tbl><w:tblPr><w:tblW w:w="10400" w:type="dxa"/>${tblBorders}</w:tblPr><w:tblGrid><w:gridCol w:w="3466"/><w:gridCol w:w="3467"/><w:gridCol w:w="3467"/></w:tblGrid>
    <w:tr>${cell(p('Signature du responsable SST', {b:1, sz:18, jc:'center'}), 3466, {fill:'F1F5F9'})}${cell(p('Signature des délégués du personnel', {b:1, sz:18, jc:'center'}), 3467, {fill:'F1F5F9'})}${cell(p('Visa DRH/Organisation', {b:1, sz:18, jc:'center'}), 3467, {fill:'F1F5F9'})}</w:tr>
    <w:tr>${cell(p(' ', {sz:48}) + p(' ', {sz:32}), 3466)}${cell(p(' ', {sz:48}), 3467)}${cell(p(' ', {sz:48}), 3467)}</w:tr>
  </w:tbl>

  <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="680" w:right="750" w:bottom="680" w:left="750"/></w:sectPr>
</w:body></w:document>`;
    return buildOfficialDocxFromBody(bodyXml, ['logo']);
  }

const FEU_OPTS = {
    travaux: [
      'Chalumeau',
      'Meulage, Tronçonnage',
      'Arc électrique'
    ],
    risques: [
      'Produits inflammables à proximité (silane, PE, PVC, cartons)',
      'Machine en marche',
      'Travail en hauteur',
      'Proximité de passages engins/piétons',
      'Risque électrique (Manipulation des équipements sous tension)',
      'Manipulation des parties tranchantes',
      'Manipulation des pièces lourdes',
      'Travail en co-activité'
    ],
    dommages: [
      'Explosion',
      'Incendie',
      'Eclatement du disque',
      'Projection des étincelles',
      'Exposition aux poussières',
      'Ecrasement',
      'Fracture',
      'Exposition au bruit',
      'Trébuchement',
      'Brûlures',
      'Plaies'
    ],
    prevention: [
      "Consignation de l'équipement",
      'Arrêt de la machine',
      'Déplacement de produits inflammables',
      'Utilisation de la nacelle',
      'Couverture anti-feu',
      'Arrosage de la zone de travail',
      'Balisage',
      "Vérification de l'état de la tronçonneuse : Câbles de branchement, disque, carter de protection",
      "Vérification l'état des bouteilles d'acétylène et d'oxygène : clapet anti-retour, flexibles, position des bouteilles, serrage des raccords, état des roues de chariot",
      'Nettoyage de la zone de travail',
      'Suivi des travaux par un animateur SST'
    ],
    epi: [
      'Masque de soudure',
      'Lunettes de protection',
      'Gants de protection',
      'Manchette de protection',
      'Masque respiratoire',
      'Bouchons anti-bruit',
      'Chaussures de protection'
    ]
  };

const HAUTEUR_OPTS = {
    materiels: [
      'Echelle simple',
      'Echelle double',
      'Echelle coulisse',
      'Echafaudage',
      'Nacelle'
    ],
    risques: [
      'Plan de stationnement incliné (risque de renversement de la nacelle)',
      'Chute de hauteur',
      "Chute d'objet",
      'Machine en marche',
      'Travail en co-activité',
      'Passage du palan',
      'Proximité de passages engins/piétons',
      'Risque électrique (Manipulation des équipements sous tension)',
      'Travaux sur canalisation pleine (eau, air…)',
      'Manipulation des parties tranchantes',
      'Manipulation des pièces lourdes'
    ],
    prevention: [
      'Consignation électrique',
      'Fermeture des vannes de la canalisation',
      'Arrêt de la machine',
      "Fiche de vérification d'harnais de sécurité, de la longe et de l'absorbeur d'énergie",
      'Balisage de la zone de travail',
      'Suivi des travaux par un animateur SST',
      'Port des équipements de protection individuelle'
    ],
    epi: [
      'Harnais',
      "Absorbeur d'énergie",
      'Longe avec mousquetons',
      'Casque de protection',
      'Lunettes de protection',
      'Gants de protection',
      'Masque respiratoire',
      'Bouchons anti-bruit',
      'Chaussures de protection'
    ]
  };

const CHIMIQUE_OPTS = {
    risques: [
      'Produit classé ATEX',
      'Présence des produits non compatibles',
      'Présence des sources de feu à côté',
      'Risque électrique (intervention sur des équipements sous tension)',
      'Intervention sur des parties tranchantes',
      'Espace confiné',
      'Machine en marche',
      'Travail en hauteur',
      'Travail en co-activité'
    ],
    prevention: [
      "Consignation de l'équipement",
      'Arrêt de la machine',
      'Arrêt des sources de feu',
      'Balisage',
      'Suivi des travaux par un animateur SST'
    ],
    epi: [
      'Masque facial',
      'Lunettes de protection',
      'Gants de protection',
      'Tenue de travail jetable',
      'Masque respiratoire',
      'Bouchons anti-bruit',
      'Chaussures de protection'
    ]
  };

const CONSIGNATION_OPTS = {
    types: [
      'Consignation électrique',
      'Consignation mécanique'
    ],
    elecChecks: [
      "Séparation de l'équipement des sources de tension électrique",
      "Condamnation en position d'ouverture des organes de séparation",
      "Identification sur place de l'ouvrage (balisage + panneau de signalisation)",
      "Vérification de l'absence de tension électrique"
    ],
    mecaChecks: [
      "Coupure de l'énergie pneumatique",
      "Coupure de l'énergie hydraulique",
      "Désaccouplement ou immobilisation d'un élément de transmission",
      "Identification sur place de l'ouvrage (balisage + panneau de signalisation)"
    ],
    materiels: [
      'Multimètre',
      'Testeur de tension',
      'Pince à dénuder',
      'Pince coupante',
      'Tournevis'
    ],
    epi: [
      'Gants diélectrique',
      'Gants anti-coupure',
      'Chaussures diélectriques',
      'Masque facial',
      'Lunettes de protection'
    ]
  };

function permisHasVal(arr, label) {
    if (!Array.isArray(arr)) return false;
    const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, "'").trim();
    const t = norm(label);
    return arr.some(x => {
      const sx = norm(x);
      return sx === t || (sx.length >= 6 && (t.includes(sx) || sx.includes(t)));
    });
  }

const PERMIS_META = {
    HAUTEUR: { title: 'Permis de travail en hauteur', code: 'PS-01/FO-03', ver: '03', maj: '31/08/2024', fo21Key: 'hauteur' },
    FEU: { title: 'Permis de feu', code: 'PS-01/FO-07', ver: '06', maj: '31/08/2024', fo21Key: 'feu' },
    HARNAIS: { title: "Fiche vérification d'harnais de sécurité", code: 'PS-01/FO-34', ver: '01', maj: '22/07/2022', fo21Key: null },
    CONSIGNATION: { title: 'Permis de Consignation / Déconsignation', code: 'PS-01/FO-36', ver: '02', maj: '16/10/2024', fo21Key: null },
    CHIMIQUE: { title: 'Permis produits chimiques liquides', code: 'PS-01/FO-37', ver: '05', maj: '31/08/2024', fo21Key: 'chimique' },
    NETTOYAGE: { title: 'Permis de nettoyage des machines', code: 'PS-01/FO-20', ver: '02', maj: '22/02/2023', fo21Key: 'nettoyage' }
  };

const STAGE_PRESETS = {
    chariot: {
      etape: 'Déplacement du matériel vers la zone de travail',
      situation: 'Collision entre les intervenants et les chariots élévateurs',
      risque: 'Mort (5) / Fracture (4) / Traumatisme (3)',
      gravite: 5,
      maitrise: 'Contrôle réglementaire du chariot, Avertisseur sonore et lumineux, Klaxon, Miroir convexe, Qualification CACES, Limitation de vitesse, Suivi animateur SST'
    },
    demontage: {
      etape: 'Démontage / Levage et manutention',
      situation: 'Chute des objets et manipulation de pièces lourdes',
      risque: 'Mort (5) / Fracture (4) / Traumatisme (3)',
      gravite: 5,
      maitrise: 'Contrôle réglementaire pont roulant et élingues, Balisage de la zone, Port des gants et casque, Suivi animateur SST'
    },
    soudage: {
      etape: 'Tronçonnage et soudage des pièces métalliques',
      situation: 'Projection étincelles, meule, bruit, câbles électriques',
      risque: 'Électrisation (4) / Brûlure (4) / Plaie oculaire (4)',
      gravite: 4,
      maitrise: 'Permis de feu, Extincteur CO2, Mise à la terre, Protecteur meule, Masque de soudure, Lunettes, Gants anti-chaleur, Bouchons anti-bruit'
    },
    hauteur: {
      etape: 'Travail en hauteur (Nacelle / Échafaudage)',
      situation: 'Chute de hauteur ou chute d\'objets',
      risque: 'Mort (5) / Fracture (4)',
      gravite: 5,
      maitrise: 'Permis de travail en hauteur, Nacelle contrôlée avec garde-corps, Harnais + longe vérifiés, Casque, Balisage au sol, Travail en binôme'
    },
    consignation: {
      etape: 'Consignation électrique et/ou mécanique',
      situation: 'Mise sous tension ou démarrage intempestif',
      risque: 'Électrocution (5) / Écrasement (5)',
      gravite: 5,
      maitrise: 'Permis de consignation/déconsignation, Séparation et condamnation par cadenas, VAT, Balisage et panneau signalisation'
    },
    chimique: {
      etape: 'Manipulation de produits chimiques liquides',
      situation: 'Projection, inhalation ou déversement',
      risque: 'Brûlure chimique (4) / Intoxication (4)',
      gravite: 4,
      maitrise: 'Permis produits chimiques, Bac de rétention, Masque facial / respiratoire, Gants et lunettes, FDS disponible'
    }
  };

function renderBundleDocx(bundle, repl) {
    let docXml = bundle.docXml;
    Object.keys(repl).forEach(k => {
      docXml = docXml.split(k).join(escXml(repl[k] ?? ''));
    });
    const files = [{ name: 'word/document.xml', content: docXml }];
    Object.keys(bundle.files).forEach(fname => {
      files.push({ name: fname, bytes: b64ToUint8(bundle.files[fname]) });
    });
    return buildZip(files, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  }

function __splitRiskPairs(r) {
    const rawR = String((r && r.risque) || '').trim();
    const rawG = String((r && r.gravite) !== undefined && r.gravite !== null ? r.gravite : '').trim();
    const rParts = rawR.split(/\s*(?:\/|\r?\n|,|;)\s*/).map(s => s.trim()).filter(Boolean);
    const gParts = rawG.split(/\s*(?:\/|\r?\n|,|;|\s+)\s*/).map(s => s.trim()).filter(Boolean);
    const guessG = name => {
      const k = name.toLowerCase();
      if (k.includes('mort') || k.includes('plaie grave')) return '5';
      if (k.includes('fracture') || k.includes('electr') || k.includes('électr') || k.includes('oculaire')) return '4';
      if (k.includes('traumat')) return '3';
      if (k.includes('plaie') || k.includes('coupure') || k.includes('brul') || k.includes('brûl')) return '2';
      return '';
    };
    if (!rParts.length) return [{ r: '', g: rawG }];
    return rParts.map((rn, idx) => ({
      r: rn,
      g: gParts[idx] || (gParts.length === 1 && rParts.length === 1 ? gParts[0] : (guessG(rn) || gParts[0] || ''))
    }));
  }

function __normalizePpRiskRows(rawRisks) {
    const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const list = (rawRisks && rawRisks.length ? rawRisks : [{ etape: '', situation: '', risque: '', gravite: '', maitrise: '' }]);
    let lastEt = '';
    let lastSit = '';
    const filled = list.map(x => {
      const etRaw = String((x && x.etape) || '').trim();
      const sitRaw = String((x && x.situation) || '').trim();
      const etChanged = etRaw !== '' && norm(etRaw) !== norm(lastEt);
      const et = etRaw || lastEt;
      if (etRaw) lastEt = etRaw;
      if (etChanged) lastSit = '';
      const sit = sitRaw || lastSit;
      if (sitRaw) lastSit = sitRaw;
      return {
        etape: et,
        situation: sit,
        risque: String((x && x.risque) || '').trim(),
        gravite: (x && x.gravite !== undefined && x.gravite !== null) ? String(x.gravite).trim() : '',
        maitrise: String((x && x.maitrise) || '').trim()
      };
    });
    // Collapse consecutive rows sharing the exact same (Étape + Situation) when Situation is non-empty
    // so Mort / Fracture / Traumatisme stay paired inside ONE unified row (zero horizontal split lines inside Col 3/4/5)!
    const collapsed = [];
    for (let i = 0; i < filled.length; ) {
      const ek = norm(filled[i].etape);
      const sk = norm(filled[i].situation);
      let j = i + 1;
      if (ek && sk) {
        while (j < filled.length && norm(filled[j].etape) === ek && norm(filled[j].situation) === sk) j++;
      }
      if (j - i > 1) {
        const grp = filled.slice(i, j);
        const allPairs = [];
        grp.forEach(g => {
          __splitRiskPairs(g).forEach(p => {
            if (p.r || p.g) allPairs.push(p);
          });
        });
        const bestM = grp.map(g => g.maitrise).find(Boolean) || '';
        collapsed.push({
          etape: grp[0].etape,
          situation: grp[0].situation,
          risque: allPairs.map(p => p.r).join('\n'),
          gravite: allPairs.map(p => p.g).join('\n'),
          maitrise: bestM
        });
      } else {
        collapsed.push(filled[i]);
      }
      i = j;
    }
    return collapsed;
  }

function buildPpDocxBlob(pp) {
    const isCourt = pp.planType === 'COURT';
    const bKey = isCourt ? 'PP_COURT' : 'PP_PV';
    if (typeof OFFICIAL_DOCX_BUNDLES !== 'undefined' && OFFICIAL_DOCX_BUNDLES[bKey]) {
      const bundle = OFFICIAL_DOCX_BUNDLES[bKey];
      const ops = parsePeopleLines(pp.personnel || '', pp.entreprise || '');
      const risks = (pp.risks && pp.risks.length) ? pp.risks : [{ etape: '', situation: '', risque: '', gravite: '', maitrise: '' }];

      let docXml = bundle.docXml;
      // 1) Fix microscopic 6pt (sz=12) font -> crisp readable 8pt (sz=16)
      docXml = docXml.replace(/<w:sz w:val="12"\/><w:szCs w:val="12"\/>/g, '<w:sz w:val="16"/><w:szCs w:val="16"/>');

      // Helper: safely remove ONLY genuinely empty <w:p> paragraphs (containing NO <w:t> text!)
      const stripEmptyP = seg => seg.replace(/<w:p>(?:(?!<\/w:p>|<w:t[ >]).)*?<\/w:p>/g, '');

      // 2) Trim blank spacer paragraphs right after {{PP_ETAPES}} so Page 1 fits completely
      const idxEt = docXml.indexOf('{{PP_ETAPES}}');
      if (idxEt !== -1) {
        const pEndEt = docXml.indexOf('</w:p>', idxEt);
        if (pEndEt !== -1) {
          const nextTbl = docXml.indexOf('<w:tbl>', pEndEt + 6);
          if (nextTbl !== -1) {
            docXml = docXml.slice(0, pEndEt + 6) + stripEmptyP(docXml.slice(pEndEt + 6, nextTbl)) + docXml.slice(nextTbl);
          }
        }
      }

      // 3) Properly clone the REAL <w:tr> row containing {{R_ETAPE}} with clean auto row height (360 twips)
      const idxR = docXml.indexOf('{{R_ETAPE}}');
      if (idxR !== -1) {
        const trRe = /<w:tr(?:\s[^>]*)?>/g;
        let m, trStart = -1;
        while ((m = trRe.exec(docXml)) !== null && m.index < idxR) trStart = m.index;
        const trEnd = docXml.indexOf('</w:tr>', idxR);
        if (trStart !== -1 && trEnd !== -1) {
          let rowTpl = docXml.slice(trStart, trEnd + 7);
          rowTpl = rowTpl.replace(/<w:trHeight[^/]*\/>/g, '<w:trHeight w:val="360" w:hRule="atLeast"/>');
          rowTpl = stripEmptyP(rowTpl);
          const _norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
          const _normRisks = __normalizePpRiskRows(risks);
          const _fmtMaitXml = txt => {
            const raw = String(txt || '').trim();
            if (!raw) return '';
            const hasBullets = /\n|•|\*\s+/.test(raw);
            const items = raw.split(hasBullets ? /(?:\r?\n|\s*•\s*|(?=\s*\*\s+))/ : /\s*,\s*/).map(s => s.replace(/^[*•\-]+\s*/, '').trim()).filter(Boolean);
            return items.map(x => escXml('* ' + x)).join('</w:t><w:br/><w:t xml:space="preserve">');
          };
          const _injectTcPr = (tcXml, vmXml, valAlignXml) => tcXml.replace(/<w:tcPr>([\s\S]*?)<\/w:tcPr>/, (_, inner) => {
            if (vmXml) {
              if (/<w:tcW[^/]*\/>/.test(inner)) inner = inner.replace(/(<w:tcW[^/]*\/>)/, '$1' + vmXml);
              else inner = vmXml + inner;
            }
            if (valAlignXml) {
              inner = inner.replace(/<w:vAlign[^/]*\/>/g, '') + valAlignXml;
            }
            return '<w:tcPr>' + inner + '</w:tcPr>';
          });
          const expandedRows = _normRisks.map((r, ri) => {
            const etKey = _norm(r.etape);
            const sitKey = _norm(r.situation);
            const prevEtSame = ri > 0 && etKey !== '' && etKey === _norm(_normRisks[ri - 1].etape);
            const nextEtSame = ri < _normRisks.length - 1 && etKey !== '' && etKey === _norm(_normRisks[ri + 1].etape);
            const prevSitSame = prevEtSame && sitKey !== '' && sitKey === _norm(_normRisks[ri - 1].situation);
            const nextSitSame = nextEtSame && sitKey !== '' && sitKey === _norm(_normRisks[ri + 1].situation);

            const vmEt = prevEtSame ? '<w:vMerge/>' : (nextEtSame ? '<w:vMerge w:val="restart"/>' : '');
            const vmSit = prevSitSame ? '<w:vMerge/>' : (nextSitSame ? '<w:vMerge w:val="restart"/>' : '');
            const pairs = __splitRiskPairs(r);
            const rXml = pairs.map(p => escXml(p.r)).join('</w:t><w:br/><w:t xml:space="preserve">');
            const gXml = pairs.map(p => escXml(p.g)).join('</w:t><w:br/><w:t xml:space="preserve">');

            // Split rowTpl into its 5 <w:tc> cells so we merge Col 1 (Étape), Col 2 (Situation), and Col 5 (Moyen de maîtrise) accurately!
            const tcs = [];
            const tcRe = /<w:tc(?:\s[^>]*)?>.*?<\/w:tc>/gs;
            let tm;
            while ((tm = tcRe.exec(rowTpl)) !== null) tcs.push({ start: tm.index, end: tm.index + tm[0].length, xml: tm[0] });
            if (tcs.length === 5) {
              let outRow = rowTpl.slice(0, tcs[0].start);
              // Col 1: Étape (merged across same Étape, vertically centered)
              outRow += _injectTcPr(tcs[0].xml, vmEt, '<w:vAlign w:val="center"/>').replace('{{R_ETAPE}}', prevEtSame ? '' : escXml(r.etape || ''));
              outRow += rowTpl.slice(tcs[0].end, tcs[1].start);
              // Col 2: Situation dangereuse (merged across same Étape+Situation)
              outRow += _injectTcPr(tcs[1].xml, vmSit, '<w:vAlign w:val="center"/>').replace('{{R_SIT}}', prevSitSame ? '' : escXml(r.situation || ''));
              outRow += rowTpl.slice(tcs[1].end, tcs[2].start);
              // Col 3: Risque HSE (line-by-line paired with Gravité)
              outRow += _injectTcPr(tcs[2].xml, '', '<w:vAlign w:val="center"/>').replace('{{R_RISQ}}', rXml);
              outRow += rowTpl.slice(tcs[2].end, tcs[3].start);
              // Col 4: Gravité (line-by-line paired with Risque HSE)
              outRow += _injectTcPr(tcs[3].xml, '', '<w:vAlign w:val="center"/>').replace('{{R_GRAV}}', gXml);
              outRow += rowTpl.slice(tcs[3].end, tcs[4].start);
              // Col 5: Moyen de maîtrise (merged strictly per Situation dangereuse!)
              outRow += _injectTcPr(tcs[4].xml, vmSit, '<w:vAlign w:val="center"/>').replace('{{R_MAIT}}', prevSitSame ? '' : _fmtMaitXml(r.maitrise || ''));
              outRow += rowTpl.slice(tcs[4].end);
              return outRow;
            }
            return rowTpl
              .replace('{{R_ETAPE}}', prevEtSame ? '' : escXml(r.etape || ''))
              .replace('{{R_SIT}}', prevSitSame ? '' : escXml(r.situation || ''))
              .replace('{{R_RISQ}}', rXml)
              .replace('{{R_GRAV}}', gXml)
              .replace('{{R_MAIT}}', prevSitSame ? '' : _fmtMaitXml(r.maitrise || ''));
          }).join('');
          docXml = docXml.slice(0, trStart) + expandedRows + docXml.slice(trEnd + 7);
          // Keep the Validation table together on one page so rows never split across pages!
          docXml = docXml.replace(/<w:tbl>(?:(?!<\/w:tbl>).)*?Validation de l[\s\S]*?<\/w:tbl>/, tbl => {
            const rows = tbl.match(/<w:tr(?:\s[^>]*)?>[\s\S]*?<\/w:tr>/g) || [];
            let idxR2 = 0;
            return tbl.replace(/<w:tr(?:\s[^>]*)?>[\s\S]*?<\/w:tr>/g, tr => {
              const isLast = (idxR2 === rows.length - 1);
              idxR2++;
              let outTr = tr;
              if (!/<w:cantSplit\/>/.test(outTr)) {
                outTr = /<w:trPr>/.test(outTr) ? outTr.replace(/<w:trPr>/, '<w:trPr><w:cantSplit/>') : outTr.replace(/<w:tr(\s[^>]*)?>/, '$&<w:trPr><w:cantSplit/></w:trPr>');
              }
              if (!isLast) {
                outTr = outTr.replace(/<w:pPr>/g, '<w:pPr><w:keepNext/>');
              }
              return outTr;
            });
          });
        }
      }

      // 4) Inject emergency contact name & phone even if template used dotted placeholder lines
      const uNom = String(pp.contactUrgence || pp.urgNom || '').trim();
      const uTel = String(pp.telUrgence || pp.urgTel || '').trim();
      if (uNom && docXml.indexOf('{{PP_URG_NOM}}') === -1) {
        docXml = docXml.replace(/Nom\/Prénom\s*:[^<]*?(?=\s*<)/, 'Nom/Prénom : ' + escXml(uNom) + '   ');
      }
      if (uTel && docXml.indexOf('{{PP_URG_TEL}}') === -1) {
        docXml = docXml.replace(/Tél\s*:[^<]*?(?=\s*<)/, 'Tél : ' + escXml(uTel) + '   ');
      }

      // 4b) Add clean breathing space before Validation table
      const _idxValT = docXml.indexOf("Validation de l'identification des dangers");
      if (_idxValT !== -1) {
        const _tblValStart = docXml.lastIndexOf('<w:tbl>', _idxValT);
        if (_tblValStart !== -1) {
          docXml = docXml.slice(0, _tblValStart) + '<w:p><w:pPr><w:spacing w:before="60" w:after="60"/></w:pPr></w:p>' + docXml.slice(_tblValStart);
        }
      }
      // 5) Clean page break right BEFORE "Identification des dangers et évaluation des risques HSE" so Page 1 & 2 NEVER split tables
      const idxId = docXml.indexOf('Identification des dangers et évaluation des risques HSE');
      if (idxId !== -1) {
        const pId = docXml.lastIndexOf('<w:p>', idxId);
        if (pId !== -1) {
          docXml = docXml.slice(0, pId) + '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' + docXml.slice(pId);
        }
      }

      const repl = {
        '{{PP_DATE}}': fmtFrDate(pp.date),
        '{{PP_LIEU}}': pp.lieu || '',
        '{{PP_NATURE}}': pp.nature || '',
        '{{PP_DDEB}}': fmtFrDate(pp.dateDebut),
        '{{PP_DFIN}}': pp.dateFin ? fmtFrDate(pp.dateFin) : '',
        '{{PP_HDEB}}': pp.heureDebut || '08:00',
        '{{PP_HFIN}}': pp.heureFin || '',
        '{{PP_HOR}}': pp.horaires || 'Horaire normal',
        '{{PP_ENT}}': pp.entreprise || '',
        '{{PP_REP}}': pp.representant || '',
        '{{PP_CHARGE}}': pp.charge || '',
        '{{PP_URG_NOM}}': uNom,
        '{{PP_URG_TEL}}': uTel,
        '{{PP_CONDUITE}}': pp.conduite || '—',
        '{{PP_HABIL}}': pp.habilitation || '—',
        '{{PP_CONFORM}}': pp.conformite || '—',
        '{{PP_ANIM}}': pp.animateur || S.animateur,
        '{{PP_RESP_SST}}': pp.respSst || S.respSst,
        '{{CHK_IMACAB}}': pp.organisme === 'IMACAB' ? '[X]' : '[ ]',
        '{{CHK_ST}}': pp.organisme !== 'IMACAB' ? '[X]' : '[ ]',
        '{{PP_ETAPES}}': (() => {
          const rList = pp.risks || [];
          if (rList.length) {
            const groups = [];
            rList.forEach(r => {
              const et = String(r.etape || '').trim();
              const sit = String(r.situation || '').trim();
              if (!et && !sit) return;
              const k = et.toLowerCase().replace(/\s+/g, ' ');
              const last = groups[groups.length - 1];
              if (last && last.k === k && k) { if (sit) last.sits.push(sit); }
              else groups.push({ k, et, sits: sit ? [sit] : [] });
            });
            return groups.map(g => (g.et ? `</w:t></w:r><w:r><w:rPr><w:b/><w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr><w:t>${escXml(g.et)}</w:t><w:br/></w:r><w:r><w:rPr><w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr><w:t xml:space="preserve">` : '') + g.sits.map(s => `    ${escXml(s)}`).join('</w:t><w:br/><w:t xml:space="preserve">')).join('</w:t><w:br/><w:t xml:space="preserve">');
          }
          const lines = (pp.etapes || '').split(/[\r\n]+/).map(s => s.trim()).filter(Boolean);
          return lines.length ? lines.map(s => `</w:t></w:r><w:r><w:rPr><w:b/><w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr><w:t>${escXml(s)}</w:t><w:br/></w:r><w:r><w:rPr><w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr><w:t xml:space="preserve">`).join('') : '—';
        })()
      };
      for (let i = 1; i <= 9; i++) repl[`{{EQ${i}}}`] = ops[i - 1] ? ops[i - 1].nom : '';
      const _ppEtapesRawXml = (() => {
        const rList = pp.risks || [];
        if (rList.length) {
          const groups = [];
          rList.forEach(r => {
            const et = String(r.etape || '').trim();
            const sit = String(r.situation || '').trim();
            if (!et && !sit) return;
            const k = et.toLowerCase().replace(/\s+/g, ' ');
            const last = groups[groups.length - 1];
            if (last && last.k === k && k) { if (sit) last.sits.push(sit); }
            else groups.push({ k, et, sits: sit ? [sit] : [] });
          });
          return groups.map(g => (g.et ? '</w:t></w:r><w:r><w:rPr><w:b/><w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr><w:t>' + escXml(g.et) + '</w:t><w:br/></w:r><w:r><w:rPr><w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr><w:t xml:space="preserve">' : '') + g.sits.map(s => '    ' + escXml(s)).join('</w:t><w:br/><w:t xml:space="preserve">')).join('</w:t><w:br/><w:t xml:space="preserve">');
        }
        const lines = (pp.etapes || '').split(/[\r\n]+/).map(s => s.trim()).filter(Boolean);
        return lines.length ? lines.map(s => '</w:t></w:r><w:r><w:rPr><w:b/><w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr><w:t>' + escXml(s) + '</w:t><w:br/></w:r><w:r><w:rPr><w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr><w:t xml:space="preserve">').join('') : '—';
      })();
      docXml = docXml.replace('{{PP_ETAPES}}', _ppEtapesRawXml);
      delete repl['{{PP_ETAPES}}'];
      return renderBundleDocx({ docXml, files: bundle.files }, repl);
    }
    throw new Error('Modèle Plan de prévention introuvable');
  }

function buildPermisDocxBlob(pm) {
    // Modèles officiels reconstruits (conformes à l'original + cases cochables) : passent par le bundle.
    const _rebuilt = ['CONSIGNATION', 'HAUTEUR', 'FEU', 'CHIMIQUE'];
    const _ub = _rebuilt.indexOf(pm.type) >= 0 && typeof OFFICIAL_DOCX_BUNDLES !== 'undefined' && OFFICIAL_DOCX_BUNDLES[pm.type];
    if (!_ub && pm.type === 'FEU') {
      const ex = pm.extra || {};
      const eqList = String(pm.equipe || '').split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
      const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const hasVal = (arr, label) => {
        if (!Array.isArray(arr)) return false;
        const t = norm(label);
        return arr.some(x => {
          const sx = norm(x);
          return sx === t || (sx.length >= 6 && (t.includes(sx) || sx.includes(t)));
        });
      };
      const fTrav = Array.isArray(ex.travaux) ? ex.travaux : [];
      const fRisq = Array.isArray(ex.risques) ? ex.risques : [];
      const fDom = Array.isArray(ex.dommages) ? ex.dommages : [];
      const fPrev = Array.isArray(ex.prevention) ? ex.prevention : [];
      const fEpi = Array.isArray(ex.epiList) ? ex.epiList : (ex.epi ? String(ex.epi).split(',').map(s => s.trim()) : []);
      const bdr = '<w:tblBorders><w:top w:val="single" w:sz="6" w:color="0F172A"/><w:left w:val="single" w:sz="6" w:color="0F172A"/><w:bottom w:val="single" w:sz="6" w:color="0F172A"/><w:right w:val="single" w:sz="6" w:color="0F172A"/><w:insideH w:val="single" w:sz="4" w:color="94A3B8"/><w:insideV w:val="single" w:sz="4" w:color="94A3B8"/></w:tblBorders>';
      const cm = '<w:tblCellMar><w:top w:w="50" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="50" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar>';
      const p = (txt, opts = {}) => {
        const b = opts.b ? '<w:b/>' : '';
        const u = opts.u ? '<w:u w:val="single"/>' : '';
        const col = opts.color ? `<w:color w:val="${opts.color}"/>` : '';
        const sz = `<w:sz w:val="${opts.sz || 18}"/>`;
        const jc = opts.align ? `<w:pPr><w:jc w:val="${opts.align}"/><w:spacing w:after="40"/></w:pPr>` : '<w:pPr><w:spacing w:after="35"/></w:pPr>';
        return `<w:p>${jc}<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>${b}${u}${col}${sz}</w:rPr><w:t xml:space="preserve">${escXml(txt)}</w:t></w:r></w:p>`;
      };
      const fmtList = (opts, sel, perLine = 3) => {
        const items = opts.map(l => (hasVal(sel, l) ? '☑ ' : '☐ ') + l);
        const lines = [];
        for (let i = 0; i < items.length; i += perLine) lines.push(items.slice(i, i + perLine).join('    '));
        return lines;
      };
      const c = (txt, w, opts = {}) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${opts.bg ? `<w:shd w:val="clear" w:fill="${opts.bg}"/>` : ''}</w:tcPr>${p(txt, opts)}</w:tc>`;
      const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:body>
  <w:tbl><w:tblPr><w:tblW w:w="10700" w:type="dxa"/>${bdr}${cm}</w:tblPr>
    <w:tr>
      ${c('IMACAB — Usine câbles', 2300, { b: true, align: 'center', sz: 20 })}
      ${c('Permis de feu', 5700, { b: true, align: 'center', sz: 28 })}
      ${c('PS-01/FO-07 | Version : 06 | Date màj : 31/08/2024 | Page : 1/1', 2700, { sz: 15 })}
    </w:tr>
  </w:tbl>
  ${p('DEMANDE DE TRAVAUX', { b: true, u: true, color: '1D4ED8', sz: 19 })}
  ${p(`Ordre de travail donné par :  Mr : ${pm.demandeur || ''}     Fonction : ${pm.service || ''}     Bon maintenance N° : ${pm.bon || '*****'}`)}
  ${p(`Lieu d'intervention : ${pm.lieu || ''}`)}
  ${p(`Nature de travail : ${pm.nature || ''}`)}
  ${p('EXECUTION DES TRAVAUX', { b: true, u: true, color: '1D4ED8', sz: 19 })}
  ${p(`Service d'intervention : ${pm.service || ''}`)}
  ${p(`Travaux exécutés par :  ${FEU_OPTS.travaux.map(l => (hasVal(fTrav, l) ? '☑ ' : '☐ ') + l).join('   ')}   ${ex.travauxAutre ? '☑' : '☐'} Autre à préciser : ${ex.travauxAutre || ''}`)}
  ${p(`Date et heure début : le ${fmtFrDate(pm.dateDebut)} à ${pm.heureDebut || ''}     Date et heure fin : le ${fmtFrDate(pm.dateFin)} à ${pm.heureFin || ''}`)}
  ${p(`Équipe d'intervention :  - Mr : ${eqList[0] || ''}    - Mr : ${eqList[1] || ''}    - Mr : ${eqList[2] || ''}    - Mr : ${eqList[3] || ''}`)}
  ${p('SERVICE SECURITE', { b: true, u: true, color: '1D4ED8', sz: 19 })}
  ${p('Risques identifiés :', { b: true, color: 'DC2626', sz: 18 })}
  ${fmtList(FEU_OPTS.risques, fRisq, 3).map(line => p(line, { sz: 17 })).join('')}
  ${p(`${ex.risquesAutre ? '☑' : '☐'} Autre à préciser : ${ex.risquesAutre || ''}`, { sz: 17 })}
  ${p('Risques et/ou dommages potentiels :', { b: true, color: 'DC2626', sz: 18 })}
  ${fmtList(FEU_OPTS.dommages, fDom, 4).map(line => p(line, { sz: 17 })).join('')}
  ${p(`${ex.dommagesAutre ? '☑' : '☐'} Autre à préciser : ${ex.dommagesAutre || ''}`, { sz: 17 })}
  ${p('Moyens de prévention et/ou de protection :', { b: true, color: '15803D', sz: 18 })}
  ${fmtList(FEU_OPTS.prevention, fPrev, 2).map(line => p(line, { sz: 17 })).join('')}
  ${p(`${ex.preventionAutre ? '☑' : '☐'} Autre à préciser : ${ex.preventionAutre || ''}`, { sz: 17 })}
  ${p('EPI à utilisés :', { b: true, color: '15803D', sz: 18 })}
  ${fmtList(FEU_OPTS.epi, fEpi, 4).map(line => p(line, { sz: 17 })).join('')}
  ${p(`Autre EPI à préciser : ${ex.epiAutre || ''}`, { sz: 17 })}
  ${p("Moyens de première intervention en cas d'incendie :", { b: true, color: '15803D', sz: 18 })}
  ${p(`Type(s) et nombre(s) d'extincteur(s) : ${ex.extincteur || 'Type CO2 (5 KG)'}`, { sz: 18 })}
  ${p("N.B : Le permis de feu ne sera opérationnel qu'après la validation du service SST", { b: true, u: true, color: 'DC2626', align: 'center', sz: 17 })}
  <w:tbl><w:tblPr><w:tblW w:w="10700" w:type="dxa"/>${bdr}${cm}</w:tblPr>
    <w:tr>${c('Visa demandeur des travaux', 3560, { bg: 'F1F5F9', b: true, align: 'center' })}${c("Visa du Chargé de l'opération", 3570, { bg: 'F1F5F9', b: true, align: 'center' })}${c('Visa service sécurité', 3570, { bg: 'F1F5F9', b: true, align: 'center' })}</w:tr>
    <w:tr>${c(' ', 3560, { sz: 28 })}${c(' ', 3570, { sz: 28 })}${c('Nom/Prénom :', 3570, { sz: 18 })}</w:tr>
  </w:tbl>
  ${p("En cas d'urgence : Responsable sécurité : 8085 / 654  |  Infirmier : 8101 / 670  |  Pompiers : 8029  |  Ambulance : 8018 (__TEL_DIRECT__)", { b: true, color: 'DC2626', align: 'center', sz: 15 })}
  <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="500" w:right="550" w:bottom="500" w:left="550"/></w:sectPr>
</w:body></w:document>`;
      return buildOfficialDocxFromBody(docXml, []);
    }
    if (!_ub && (pm.type === 'HAUTEUR' || pm.type === 'CHIMIQUE' || pm.type === 'CONSIGNATION')) {
      const ex = pm.extra || {};
      const eqList = String(pm.equipe || '').split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
      const bdr = '<w:tblBorders><w:top w:val="single" w:sz="6" w:color="0F172A"/><w:left w:val="single" w:sz="6" w:color="0F172A"/><w:bottom w:val="single" w:sz="6" w:color="0F172A"/><w:right w:val="single" w:sz="6" w:color="0F172A"/><w:insideH w:val="single" w:sz="4" w:color="64748B"/><w:insideV w:val="single" w:sz="4" w:color="64748B"/></w:tblBorders>';
      const cm = '<w:tblCellMar><w:top w:w="45" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="45" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar>';
      const wp = (txt, opts = {}) => {
        const b = opts.b ? '<w:b/>' : '';
        const u = opts.u ? '<w:u w:val="single"/>' : '';
        const col = opts.color ? `<w:color w:val="${opts.color}"/>` : '';
        const sz = `<w:sz w:val="${opts.sz || 17}"/>`;
        const jc = opts.align ? `<w:pPr><w:jc w:val="${opts.align}"/><w:spacing w:after="32"/></w:pPr>` : '<w:pPr><w:spacing w:after="28"/></w:pPr>';
        return `<w:p>${jc}<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>${b}${u}${col}${sz}</w:rPr><w:t xml:space="preserve">${escXml(txt)}</w:t></w:r></w:p>`;
      };
      const wc = (txt, w, opts = {}) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${opts.bg ? `<w:shd w:val="clear" w:fill="${opts.bg}"/>` : ''}</w:tcPr>${wp(txt, opts)}</w:tc>`;
      const fmtL = (opts, sel, perLine = 3) => {
        const items = opts.map(l => (permisHasVal(sel, l) ? '☑ ' : '☐ ') + l);
        const lines = [];
        for (let i = 0; i < items.length; i += perLine) lines.push(items.slice(i, i + perLine).join('    '));
        return lines;
      };
      const meta = PERMIS_META[pm.type] || { title: pm.type, code: 'PS-01', ver: '01', maj: '2024' };
      const hdrXml = `<w:tbl><w:tblPr><w:tblW w:w="10700" w:type="dxa"/>${bdr}${cm}</w:tblPr><w:tr>${wc('IMACAB — Usine câbles', 2300, { b: true, align: 'center', sz: 19 })}${wc(meta.title, 5700, { b: true, align: 'center', sz: 24 })}${wc(`${meta.code} | Version : ${meta.ver} | Date màj : ${meta.maj} | Page : 1/1`, 2700, { sz: 14 })}</w:tr></w:tbl>`;
      let bodyXml = '';
      if (pm.type === 'HAUTEUR') {
        const hEpi = Array.isArray(ex.epiList) ? ex.epiList : (ex.epi ? String(ex.epi).split(',').map(s => s.trim()) : []);
        bodyXml = wp('DEMANDEUR DE TRAVAUX', { b: true, u: true, color: '1D4ED8', sz: 18 })
          + wp(`Service / sous-traitant : ${pm.service || ''}    Date : ${fmtFrDate(pm.dateDebut)}    Heure : ${pm.heureDebut || ''}    Mr : ${pm.demandeur || ''}`)
          + wp(`Zone d'intervention : ${pm.lieu || ''}    Nature de travaux : ${pm.nature || ''}`)
          + wp("N.B : Le permis ne sera opérationnel qu'après la validation du service SST", { b: true, color: 'DC2626', align: 'center', sz: 16 })
          + wp('EXÉCUTION DE TRAVAUX', { b: true, u: true, color: '1D4ED8', sz: 18 })
          + wp(`Date d'exécution : ${fmtFrDate(pm.dateDebut)}    Heure début : ${pm.heureDebut || ''}    Heure fin : ${pm.heureFin || ''}    Chargé d'opération : ${pm.charge || ''}`)
          + wp(`Équipe : ${eqList.join(' | ') || ''}`)
          + wp(`Matériels utilisés : ${HAUTEUR_OPTS.materiels.map(l => (permisHasVal(ex.materiels, l) ? '☑ ' : '☐ ') + l).join('   ')}   ${ex.materielsAutre ? '☑' : '☐'} Autre : ${ex.materielsAutre || ''}`)
          + wp('SERVICE SÉCURITÉ', { b: true, u: true, color: '1D4ED8', sz: 18 })
          + wp('Risques identifiés :', { b: true, color: 'DC2626' })
          + fmtL(HAUTEUR_OPTS.risques, ex.risques, 2).map(l => wp(l, { sz: 16 })).join('')
          + wp(`${ex.risquesAutre ? '☑' : '☐'} Autre à préciser : ${ex.risquesAutre || ''}`, { sz: 16 })
          + wp('Moyens de prévention et/ou de protection :', { b: true, color: '15803D' })
          + fmtL(HAUTEUR_OPTS.prevention, ex.prevention, 2).map(l => wp(l, { sz: 16 })).join('')
          + wp(`${ex.preventionAutre ? '☑' : '☐'} Autre à préciser : ${ex.preventionAutre || ''}`, { sz: 16 })
          + wp('EPI à utilisés :', { b: true, color: '15803D' })
          + fmtL(HAUTEUR_OPTS.epi, hEpi, 3).map(l => wp(l, { sz: 16 })).join('')
          + wp(`Autre EPI à préciser : ${ex.epiAutre || ''}`, { sz: 16 })
          + `<w:tbl><w:tblPr><w:tblW w:w="10700" w:type="dxa"/>${bdr}${cm}</w:tblPr><w:tr>${wc('Visa demandeur des travaux', 3560, { bg: 'F1F5F9', b: true, align: 'center' })}${wc("Visa du Chargé de l'opération", 3570, { bg: 'F1F5F9', b: true, align: 'center' })}${wc('Visa service sécurité', 3570, { bg: 'F1F5F9', b: true, align: 'center' })}</w:tr><w:tr>${wc(' ', 3560, { sz: 28 })}${wc(' ', 3570, { sz: 28 })}${wc('Nom/Prénom :', 3570, { sz: 16 })}</w:tr></w:tbl>`
          + wp("En cas d'urgence : Responsable sécurité : 8085 / 654  |  Infirmier : 8101 / 670  |  Pompiers : 8029  |  Ambulance : 8018 (__TEL_DIRECT__)", { b: true, color: 'DC2626', align: 'center', sz: 15 });
      } else if (pm.type === 'CHIMIQUE') {
        const chEpi = Array.isArray(ex.epiList) ? ex.epiList : (ex.epi ? String(ex.epi).split(',').map(s => s.trim()) : []);
        const ghsLabels = ['toxique','irritant','inflammable','comburant','explosif','environnement','corrosif','pression'];
        bodyXml = wp('DEMANDEUR', { b: true, u: true, color: '1D4ED8', sz: 18 })
          + wp(`Date : ${fmtFrDate(pm.dateDebut)}    Heure : ${pm.heureDebut || ''}    Nom et Prénom : ${pm.demandeur || ''}    Service : ${pm.service || ''}`)
          + wp(`Produit : ${ex.produit || ''}    Quantité demandée : ${ex.qte || ''} L    Lieu : ${pm.lieu || ''}`)
          + wp(`Nature des travaux : ${pm.nature || ''}    Utilisateurs : ${eqList.join(' | ') || ''}`)
          + wp('SERVICE SÉCURITÉ', { b: true, u: true, color: '1D4ED8', sz: 18 })
          + wp(`Pictogrammes SGH : ${ghsLabels.map(g => (permisHasVal(ex.ghs, g) ? '☑ ' : '☐ ') + g).join('   ')}`, { sz: 16 })
          + wp('Risques identifiés :', { b: true, color: 'DC2626' })
          + fmtL(CHIMIQUE_OPTS.risques, ex.risques, 2).map(l => wp(l, { sz: 16 })).join('')
          + wp(`${ex.risquesAutre ? '☑' : '☐'} Autre à préciser : ${ex.risquesAutre || ''}`, { sz: 16 })
          + wp('Moyens de prévention et/ou de protection :', { b: true, color: '15803D' })
          + fmtL(CHIMIQUE_OPTS.prevention, ex.prevention, 2).map(l => wp(l, { sz: 16 })).join('')
          + wp(`${ex.preventionAutre ? '☑' : '☐'} Autre à préciser : ${ex.preventionAutre || ''}`, { sz: 16 })
          + wp(`Extincteur(s) : ${ex.extincteur || '—'}`)
          + wp('EPI à utilisés :', { b: true, color: '15803D' })
          + fmtL(CHIMIQUE_OPTS.epi, chEpi, 3).map(l => wp(l, { sz: 16 })).join('')
          + wp(`Autre EPI à préciser : ${ex.epiAutre || ''}`, { sz: 16 })
          + wp(`Date fin : ${fmtFrDate(pm.dateFin)}  Heure fin : ${pm.heureFin || ''}  Qté restante : ${ex.restant || '—'} L (${permisHasVal(ex.restantType, 'Matière première') ? '☑' : '☐'} Matière première  ${permisHasVal(ex.restantType, 'Déchet') ? '☑' : '☐'} Déchet)  Zone stockage : ${ex.stockage || '—'}`)
          + `<w:tbl><w:tblPr><w:tblW w:w="10700" w:type="dxa"/>${bdr}${cm}</w:tblPr><w:tr>${wc('Visa demandeur des travaux', 5350, { bg: 'F1F5F9', b: true, align: 'center' })}${wc('Visa service sécurité', 5350, { bg: 'F1F5F9', b: true, align: 'center' })}</w:tr><w:tr>${wc(' ', 5350, { sz: 28 })}${wc('Nom/Prénom :', 5350, { sz: 16 })}</w:tr></w:tbl>`;
      } else {
        const cEpi = Array.isArray(ex.epiList) ? ex.epiList : (ex.epi ? String(ex.epi).split(',').map(s => s.trim()) : []);
        const cElec = Array.isArray(ex.elecChecks) ? ex.elecChecks : (Array.isArray(ex.checks) ? ex.checks : []);
        const cMeca = Array.isArray(ex.mecaChecks) ? ex.mecaChecks : (Array.isArray(ex.checks) ? ex.checks : []);
        bodyXml = wp(CONSIGNATION_OPTS.types.map(l => (permisHasVal(ex.types, l) ? '☑ ' : '☐ ') + l).join('          '), { b: true, align: 'center' })
          + wp(`Chargé(s) de consignation : ${ex.chargeCons || pm.charge || ''}    Date : ${fmtFrDate(pm.dateDebut)}    Heure : ${pm.heureDebut || ''}    Bon N° : ${pm.bon || '—'}`)
          + wp(`Zone : ${pm.lieu || ''}    Nature : ${pm.nature || ''}    Équipement(s) à consigner : ${ex.equipement || '—'}`)
          + wp('Partie électrique :', { b: true, color: '1D4ED8' })
          + fmtL(CONSIGNATION_OPTS.elecChecks, cElec, 2).map(l => wp(l, { sz: 16 })).join('')
          + wp('Partie mécanique :', { b: true, color: '1D4ED8' })
          + fmtL(CONSIGNATION_OPTS.mecaChecks, cMeca, 2).map(l => wp(l, { sz: 16 })).join('')
          + wp(`${ex.consAutre ? '☑' : '☐'} Autre(s) à préciser : ${ex.consAutre || ''}`, { sz: 16 })
          + wp(`Exécution : Service ${pm.service || ''}  |  Chargé d'opération : ${pm.charge || ''}  |  Équipe : ${eqList.join(' | ') || ''}`)
          + wp(`Matériels utilisés : ${CONSIGNATION_OPTS.materiels.map(l => (permisHasVal(ex.materiels, l) ? '☑ ' : '☐ ') + l).join('   ')}   ${ex.materielsAutre ? '☑' : '☐'} Autre : ${ex.materielsAutre || ''}`)
          + wp('EPI à utilisés :', { b: true, color: '15803D' })
          + fmtL(CONSIGNATION_OPTS.epi, cEpi, 3).map(l => wp(l, { sz: 16 })).join('')
          + wp(`Autre EPI à préciser : ${ex.epiAutre || ''}`, { sz: 16 })
          + wp(`Déconsignation : ${ex.deconsignation || 'En attente de fin des travaux'}`)
          + `<w:tbl><w:tblPr><w:tblW w:w="10700" w:type="dxa"/>${bdr}${cm}</w:tblPr><w:tr>${wc('Visa consig. électrique', 2675, { bg: 'F1F5F9', b: true, align: 'center', sz: 15 })}${wc('Visa consig. mécanique', 2675, { bg: 'F1F5F9', b: true, align: 'center', sz: 15 })}${wc("Visa Chargé d'opération", 2675, { bg: 'F1F5F9', b: true, align: 'center', sz: 15 })}${wc('Visa service sécurité', 2675, { bg: 'F1F5F9', b: true, align: 'center', sz: 15 })}</w:tr><w:tr>${wc(' ', 2675, { sz: 28 })}${wc(' ', 2675, { sz: 28 })}${wc(' ', 2675, { sz: 28 })}${wc('Nom/Prénom :', 2675, { sz: 15 })}</w:tr></w:tbl>`
          + wp("En cas d'urgence : Responsable sécurité : 8085 / 654  |  Infirmier : 8101 / 670  |  Pompiers : 8029  |  Ambulance : 8018", { b: true, color: 'DC2626', align: 'center', sz: 15 });
      }
      const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${hdrXml}${bodyXml}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="480" w:right="520" w:bottom="480" w:left="520"/></w:sectPr></w:body></w:document>`;
      return buildOfficialDocxFromBody(docXml, []);
    }
    if (typeof OFFICIAL_DOCX_BUNDLES !== 'undefined' && OFFICIAL_DOCX_BUNDLES[pm.type]) {
      const ex = pm.extra || {};
      const eqList = String(pm.equipe || '').split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
      const hasTrav = k => Array.isArray(ex.travaux) && ex.travaux.some(x => String(x).toLowerCase().includes(k));
      const hasGhs = k => Array.isArray(ex.ghs) && ex.ghs.some(x => String(x).toLowerCase().includes(k));
      const repl = {
        '{{PM_DDEB}}': fmtFrDate(pm.dateDebut),
        '{{PM_HDEB}}': pm.heureDebut || '08:00',
        '{{PM_DFIN}}': fmtFrDate(pm.dateFin),
        '{{PM_HFIN}}': pm.heureFin || '18:00',
        '{{PM_DEM}}': pm.demandeur || '',
        '{{PM_SERVICE}}': pm.service || 'IMACAB',
        '{{PM_LIEU}}': pm.lieu || '',
        '{{PM_BON}}': pm.bon || '—',
        '{{PM_NATURE}}': pm.nature || '',
        '{{PM_CHARGE}}': pm.charge || pm.demandeur || '',
        '{{PM_REP}}': pm.service || '',
        '{{PM_ANIM}}': S.animateur,
        '{{PM_EPI}}': ex.epi || 'EPI standards requis',
        '{{EQ1}}': eqList[0] || '',
        '{{EQ2}}': eqList[1] || '',
        '{{EQ3}}': eqList[2] || '',
        '{{EQ4}}': eqList[3] || '',
        '{{H_MAT}}': [['simple','Échelle simple'],['double','Échelle double'],['coulisse','Échelle coulisse'],['Echafaudage','Échafaudage'],['Nacelle','Nacelle']].map(([k,l]) => (Array.isArray(ex.materiels) && ex.materiels.some(x => x.toLowerCase().includes(k.toLowerCase())) ? '☑ ' : '☐ ') + l).join('  '),
        '{{H_RISQUES}}': [['Chute de hauteur','Chute de hauteur'],["Chute d'objet","Chute d'objet"],['co-activité','Travail en co-activité'],['électrique','Risque électrique']].map(([k,l]) => ((Array.isArray(ex.risques) ? ex.risques : ['Chute de hauteur',"Chute d'objet"]).some(x => x.toLowerCase().includes(k.toLowerCase())) ? '☑ ' : '☐ ') + l).join('  '),
        '{{H_PREV}}': [['harnais','Fiche vérification harnais'],['Balisage','Balisage'],['EPI','Port des EPI'],['Consignation','Consignation électrique'],['Surveillant','Surveillant']].map(([k,l]) => ((Array.isArray(ex.prevention) ? ex.prevention : ['Fiche vérification harnais','Balisage']).some(x => x.toLowerCase().includes(k.toLowerCase())) ? '☑ ' : '☐ ') + l).join('  '),
        '{{F_CHAL}}': hasTrav('chalumeau') ? '☑' : '☐',
        '{{F_MEUL}}': hasTrav('meulage') ? '☑' : '☐',
        '{{F_ARC}}': hasTrav('arc') ? '☑' : '☐',
        '{{F_AUTRE_CHK}}': '☐',
        '{{F_AUTRE}}': '',
        '{{F_EXT}}': ex.extincteur || 'Type CO2 (5 KG)',
        '{{C_PROD}}': ex.produit || '—',
        '{{C_QTE}}': ex.qte || '—',
        '{{C_REST}}': ex.restant || '—',
        '{{C_STOCK}}': ex.stockage || 'Magasin produits chimiques',
        '{{GHS_TOX}}': hasGhs('toxique') ? '☑' : '☐',
        '{{GHS_IRR}}': hasGhs('irritant') ? '☑' : '☐',
        '{{GHS_INF}}': hasGhs('inflammable') ? '☑' : '☐',
        '{{GHS_COM}}': hasGhs('comburant') ? '☑' : '☐',
        '{{GHS_EXP}}': hasGhs('explosif') ? '☑' : '☐',
        '{{GHS_ENV}}': hasGhs('environnement') ? '☑' : '☐',
        '{{GHS_COR}}': hasGhs('corrosif') ? '☑' : '☐',
        '{{GHS_PRE}}': hasGhs('pression') ? '☑' : '☐',
        '{{N_EQ}}': ex.equipements || pm.nature || '—',
        '{{N_PROD}}': ex.produits || '—',
        '{{N_DANG}}': ex.dangers || 'Consignation / arrêt machine vérifié avant nettoyage.',
        '{{CON_CHARGE}}': ex.chargeCons || pm.charge || '',
        '{{CON_EQUIP}}': ex.equipement || '—',
        '{{CON_CHECKS}}': [['Séparation','Séparation'],['Condamnation','Condamnation + Balisage'],['VAT','VAT'],['pneumatique','Coupure pneumatique/hydraulique'],['terre','MALT']].map(([k,l]) => ((Array.isArray(ex.checks) ? ex.checks : ['Séparation','Condamnation','VAT']).some(x => x.toLowerCase().includes(k.toLowerCase())) ? '☑ ' : '☐ ') + l).join('  '),
        '{{PM_EQ}}': eqList.join(', ') || pm.demandeur || '',
        '{{HAR_NUM}}': ex.numHarnais || 'N° —',
        '{{C_HAR_OK}}': (ex.conclusion || 'Conforme') === 'Conforme' ? 'X' : '',
        '{{C_HAR_KO}}': (ex.conclusion || 'Conforme') !== 'Conforme' ? 'X' : '',
        '{{C_LON_OK}}': (ex.conclusionLonge || ex.conclusion || 'Conforme') === 'Conforme' ? 'X' : '',
        '{{C_LON_KO}}': (ex.conclusionLonge || ex.conclusion || 'Conforme') !== 'Conforme' ? 'X' : '',
        '{{C_ABS_OK}}': (ex.conclusionAbs || ex.conclusion || 'Conforme') === 'Conforme' ? 'X' : '',
        '{{C_ABS_KO}}': (ex.conclusionAbs || ex.conclusion || 'Conforme') !== 'Conforme' ? 'X' : ''
      };
      for (let i = 1; i <= 10; i++) {
        const ko = Array.isArray(ex.harnaisKo) && ex.harnaisKo.includes('H' + i);
        repl[`{{H${i}_O}}`] = ko ? '' : 'X';
        repl[`{{H${i}_N}}`] = ko ? 'X' : '';
      }
      for (let i = 1; i <= 4; i++) {
        const ko = Array.isArray(ex.longeKo) && ex.longeKo.includes('L' + i);
        repl[`{{L${i}_O}}`] = ko ? '' : 'X';
        repl[`{{L${i}_N}}`] = ko ? 'X' : '';
      }
      for (let i = 1; i <= 4; i++) {
        const ko = Array.isArray(ex.absKo) && ex.absKo.includes('A' + i);
        repl[`{{A${i}_O}}`] = ko ? '' : 'X';
        repl[`{{A${i}_N}}`] = ko ? 'X' : '';
      }
      // Cases cochables des modèles officiels reconstruits (case noire à X).
      const COCHE = '\u2612', VIDE = '\u2610';
      const cb = (arr, label) => permisHasVal(arr, label) ? COCHE : VIDE;
      repl['{{EQ5}}'] = eqList[4] || '';
      repl['{{EQ6}}'] = eqList[5] || '';
      if (pm.type === 'CONSIGNATION' && typeof CONSIGNATION_OPTS !== 'undefined') {
        const cElec = Array.isArray(ex.elecChecks) ? ex.elecChecks : (Array.isArray(ex.checks) ? ex.checks : []);
        const cMeca = Array.isArray(ex.mecaChecks) ? ex.mecaChecks : (Array.isArray(ex.checks) ? ex.checks : []);
        const cEpi = Array.isArray(ex.epiList) ? ex.epiList : (ex.epi ? String(ex.epi).split(',').map(s => s.trim()) : []);
        repl['{{T_ELEC}}'] = permisHasVal(ex.types, 'électrique') ? COCHE : VIDE;
        repl['{{T_MECA}}'] = permisHasVal(ex.types, 'mécanique') ? COCHE : VIDE;
        CONSIGNATION_OPTS.elecChecks.forEach((l, i) => repl[`{{CE${i + 1}}}`] = cb(cElec, l));
        CONSIGNATION_OPTS.mecaChecks.forEach((l, i) => repl[`{{CM${i + 1}}}`] = cb(cMeca, l));
        CONSIGNATION_OPTS.materiels.forEach((l, i) => repl[`{{MAT${i + 1}}}`] = cb(ex.materiels, l));
        CONSIGNATION_OPTS.epi.forEach((l, i) => repl[`{{EPI${i + 1}}}`] = cb(cEpi, l));
      }
      if (pm.type === 'HAUTEUR' && typeof HAUTEUR_OPTS !== 'undefined') {
        const hEpi = Array.isArray(ex.epiList) ? ex.epiList : (ex.epi ? String(ex.epi).split(',').map(s => s.trim()) : []);
        HAUTEUR_OPTS.materiels.forEach((l, i) => repl[`{{MAT${i + 1}}}`] = cb(ex.materiels, l));
        HAUTEUR_OPTS.risques.forEach((l, i) => repl[`{{RISQ${i + 1}}}`] = cb(ex.risques, l));
        HAUTEUR_OPTS.prevention.forEach((l, i) => repl[`{{PREV${i + 1}}}`] = cb(ex.prevention, l));
        HAUTEUR_OPTS.epi.forEach((l, i) => repl[`{{EPI${i + 1}}}`] = cb(hEpi, l));
      }
      if (pm.type === 'FEU' && typeof FEU_OPTS !== 'undefined') {
        const fEpi = Array.isArray(ex.epiList) ? ex.epiList : (ex.epi ? String(ex.epi).split(',').map(s => s.trim()) : []);
        repl['{{PM_DFIN}}'] = fmtFrDate(pm.dateFin);
        FEU_OPTS.travaux.forEach((l, i) => repl[`{{TRAV${i + 1}}}`] = cb(ex.travaux, l));
        FEU_OPTS.risques.forEach((l, i) => repl[`{{RISQ${i + 1}}}`] = cb(ex.risques, l));
        FEU_OPTS.dommages.forEach((l, i) => repl[`{{DOM${i + 1}}}`] = cb(ex.dommages, l));
        FEU_OPTS.prevention.forEach((l, i) => repl[`{{PREV${i + 1}}}`] = cb(ex.prevention, l));
        FEU_OPTS.epi.forEach((l, i) => repl[`{{EPI${i + 1}}}`] = cb(fEpi, l));
      }
      if (pm.type === 'CHIMIQUE' && typeof CHIMIQUE_OPTS !== 'undefined') {
        const chEpi = Array.isArray(ex.epiList) ? ex.epiList : (ex.epi ? String(ex.epi).split(',').map(s => s.trim()) : []);
        const hasGhsV = k => Array.isArray(ex.ghs) && ex.ghs.some(x => String(x).toLowerCase().includes(k));
        repl['{{GHS_TOX}}'] = hasGhsV('toxique') ? COCHE : VIDE;
        repl['{{GHS_IRR}}'] = hasGhsV('irritant') ? COCHE : VIDE;
        repl['{{GHS_INF}}'] = hasGhsV('inflammable') ? COCHE : VIDE;
        repl['{{GHS_COM}}'] = hasGhsV('comburant') ? COCHE : VIDE;
        repl['{{GHS_EXP}}'] = hasGhsV('explosif') ? COCHE : VIDE;
        repl['{{GHS_ENV}}'] = hasGhsV('environnement') ? COCHE : VIDE;
        repl['{{GHS_COR}}'] = hasGhsV('corrosif') ? COCHE : VIDE;
        repl['{{GHS_PRE}}'] = hasGhsV('pression') ? COCHE : VIDE;
        repl['{{REST_MP}}'] = permisHasVal(ex.restantType, 'Matière première') ? COCHE : VIDE;
        repl['{{REST_DE}}'] = permisHasVal(ex.restantType, 'Déchet') ? COCHE : VIDE;
        CHIMIQUE_OPTS.risques.forEach((l, i) => repl[`{{RISQ${i + 1}}}`] = cb(ex.risques, l));
        CHIMIQUE_OPTS.prevention.forEach((l, i) => repl[`{{PREV${i + 1}}}`] = cb(ex.prevention, l));
        CHIMIQUE_OPTS.epi.forEach((l, i) => repl[`{{EPI${i + 1}}}`] = cb(chEpi, l));
      }
      return renderBundleDocx(OFFICIAL_DOCX_BUNDLES[pm.type], repl);
    }
    const meta = PERMIS_META[pm.type] || { title: pm.type, code: 'PS-01', ver: '01', maj: '2024' };
    const ex = pm.extra || {};
    const bdr = '<w:tblBorders><w:top w:val="single" w:sz="6" w:color="0F172A"/><w:bottom w:val="single" w:sz="6" w:color="0F172A"/><w:left w:val="single" w:sz="6" w:color="0F172A"/><w:right w:val="single" w:sz="6" w:color="0F172A"/><w:insideH w:val="single" w:sz="4" w:color="334155"/><w:insideV w:val="single" w:sz="4" w:color="334155"/></w:tblBorders>';
    const cm = '<w:tblCellMar><w:top w:w="40" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:left w:w="70" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar>';
    const c = (txt, w, o = {}) => {
      const gs = o.span ? `<w:gridSpan w:val="${o.span}"/>` : '';
      const shd = o.bg ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.bg}"/>` : '';
      const jc = o.align ? `<w:jc w:val="${o.align}"/>` : '';
      return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${gs}${shd}</w:tcPr><w:p><w:pPr><w:spacing w:before="15" w:after="15"/>${jc}</w:pPr><w:r><w:rPr>${o.b?'<w:b/>':''}<w:sz w:val="${o.sz||17}"/></w:rPr><w:t>${escXml(String(txt ?? ''))}</w:t></w:r></w:p></w:tc>`;
    };
    const logoXml = makeInlinePngXml('rIdOfflogo', 301, 'imacab_logo', 1300000, 380000);
    const mediaKeys = ['logo'];
    let extraSectionXml = '';
    if (pm.type === 'CHIMIQUE') {
      const ghsMap = [
        ['toxique', 'Toxique'], ['irritant', 'Irritant'], ['inflammable', 'Inflammable'], ['comburant', 'Comburant'],
        ['explosif', 'Explosif'], ['environnement', 'Env.'], ['corrosif', 'Corrosif'], ['pression', 'Pression']
      ];
      ghsMap.forEach(([k]) => mediaKeys.push(k));
      const ghsCells = ghsMap.map(([k, lbl], idx) => {
        const checked = Array.isArray(ex.ghs) && ex.ghs.some(x => String(x).toLowerCase().includes(k));
        const pic = makeInlinePngXml('rIdOff' + k, 310 + idx, 'ghs_' + k, 420000, 420000);
        return `<w:tc><w:tcPr><w:tcW w:w="1337" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r>${pic}</w:r></w:p><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="13"/></w:rPr><w:t>${escXml(lbl)} ${checked ? '[X]' : '[ ]'}</w:t></w:r></w:p></w:tc>`;
      }).join('');
      extraSectionXml = `
        <w:p><w:r><w:rPr><w:b/><w:sz w:val="18"/></w:rPr><w:t>Produit : ${escXml(ex.produit||'—')}  |  Quantité demandée : ${escXml(ex.qte||'—')} L  |  Restante : ${escXml(ex.restant||'—')} L  |  Stockage : ${escXml(ex.stockage||'—')}</w:t></w:r></w:p>
        <w:tbl><w:tblPr><w:tblW w:w="10700" w:type="dxa"/>${bdr}${cm}</w:tblPr>
          <w:tr>${c('Identification des pictogrammes de danger', 10700, { span: 8, bg: 'F1F5F9', b: true, align: 'center' })}</w:tr>
          <w:tr>${ghsCells}</w:tr>
        </w:tbl>`;
    } else if (pm.type === 'FEU') {
      extraSectionXml = `<w:p><w:r><w:rPr><w:sz w:val="18"/></w:rPr><w:t>Travaux : ${escXml((ex.travaux||[]).join(', ')||'—')}  |  Prévention : ${escXml((ex.prevention||[]).join(', ')||'—')}  |  Extincteur : ${escXml(ex.extincteur||'CO2 5 KG')}</w:t></w:r></w:p>`;
    } else if (pm.type === 'HAUTEUR') {
      extraSectionXml = `<w:p><w:r><w:rPr><w:sz w:val="18"/></w:rPr><w:t>Matériels : ${escXml((ex.materiels||[]).join(', ')||'—')}  |  Prévention : ${escXml((ex.prevention||[]).join(', ')||'—')}</w:t></w:r></w:p>`;
    } else if (pm.type === 'NETTOYAGE') {
      extraSectionXml = `<w:p><w:r><w:rPr><w:sz w:val="18"/></w:rPr><w:t>Équipements : ${escXml(ex.equipements||'—')}  |  Produits : ${escXml(ex.produits||'—')}  |  Dangers : ${escXml(ex.dangers||'—')}</w:t></w:r></w:p>`;
    } else if (pm.type === 'CONSIGNATION') {
      extraSectionXml = `<w:p><w:r><w:rPr><w:sz w:val="18"/></w:rPr><w:t>Chargé consignation : ${escXml(ex.chargeCons||'—')}  |  Équipement : ${escXml(ex.equipement||'—')}  |  Vérifications : ${escXml((ex.checks||[]).join(', ')||'—')}  |  Déconsignation : ${escXml(ex.deconsignation||'En attente')}</w:t></w:r></w:p>`;
    }
    const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
<w:body>
  <w:tbl><w:tblPr><w:tblW w:w="10700" w:type="dxa"/>${bdr}${cm}</w:tblPr>
    <w:tr>
      <w:tc><w:tcPr><w:tcW w:w="2200" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r>${logoXml}</w:r></w:p></w:tc>
      ${c(meta.title, 5800, { b: true, align: 'center', sz: 24 })}
      ${c(`${meta.code} | Version : ${meta.ver} | Date màj : ${meta.maj} | Page : 1/1`, 2700, { sz: 15 })}
    </w:tr>
  </w:tbl>
  <w:tbl><w:tblPr><w:tblW w:w="10700" w:type="dxa"/>${bdr}${cm}</w:tblPr>
    <w:tr>${c('Demandeur : ' + (pm.demandeur||'—'), 5350)}${c('Service / Sous-traitant : ' + (pm.service||'—'), 5350)}</w:tr>
    <w:tr>${c("Zone / Machine : " + (pm.lieu||'—'), 5350)}${c("Chargé d'opération : " + (pm.charge||'—'), 5350)}</w:tr>
    <w:tr>${c('Début : ' + fmtFrDate(pm.dateDebut) + ' à ' + (pm.heureDebut||''), 5350)}${c('Fin : ' + fmtFrDate(pm.dateFin) + ' à ' + (pm.heureFin||''), 5350)}</w:tr>
    <w:tr>${c('Nature des travaux : ' + (pm.nature||'—'), 10700, { span: 2 })}</w:tr>
    <w:tr>${c("Équipe d'intervention : " + (pm.equipe||'—'), 10700, { span: 2 })}</w:tr>
    <w:tr>${c('EPI à utiliser : ' + (ex.epi||'EPI standards IMACAB'), 10700, { span: 2 })}</w:tr>
  </w:tbl>
  ${extraSectionXml}
  <w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="DC2626"/><w:sz w:val="17"/></w:rPr><w:t>N.B : Ce permis ne sera opérationnel qu'après la validation du service SST.</w:t></w:r></w:p>
  <w:tbl><w:tblPr><w:tblW w:w="10700" w:type="dxa"/>${bdr}${cm}</w:tblPr>
    <w:tr>${c('Visa Demandeur',3560,{bg:'F1F5F9',b:true,align:'center'})}${c("Visa Chargé d'opération",3570,{bg:'F1F5F9',b:true,align:'center'})}${c('Visa Service Sécurité',3570,{bg:'F1F5F9',b:true,align:'center'})}</w:tr>
    <w:tr>${c(' ',3560)}${c(' ',3570)}${c('Nom/Prénom :',3570)}</w:tr>
  </w:tbl>
  <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="550" w:right="600" w:bottom="550" w:left="600"/></w:sectPr>
</w:body></w:document>`;
    return buildOfficialDocxFromBody(docXml, mediaKeys);
  }

function buildPpPaperHtml(pp) {
    const isCourt = pp.planType === 'COURT';
    const code = isCourt ? 'PS-01/FO-06' : 'PS-01/FO-18';
    const ver = isCourt ? '01' : '05';
    const maj = isCourt ? '18/07/2016' : '21/07/2025';
    const title = isCourt ? 'Plan de prévention' : 'PV des travaux : Plan de prévention HSE des travaux';
    const logoSrc = 'data:image/png;base64,' + OFFICIAL_MEDIA_B64.logo;
    const persLines = (pp.personnel || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const _normH = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const _fmtMaitH = txt => { const raw = String(txt || '').trim(); if (!raw) return ''; const hasB = /\n|•|\*\s+/.test(raw); return raw.split(hasB ? /(?:\r?\n|\s*•\s*|(?=\s*\*\s+))/ : /\s*,\s*/).map(s => s.replace(/^[*•\-]+\s*/, '').trim()).filter(Boolean).map(x => escXml('* ' + x)).join('<br>'); };
    const _rArr = __normalizePpRiskRows(pp.risks || []);
    const riskRows = _rArr.length ? _rArr.map((r, ri) => {
      const etKey = _normH(r.etape);
      const sitKey = _normH(r.situation);
      const prevEtSame = ri > 0 && etKey !== '' && etKey === _normH(_rArr[ri - 1].etape);
      const prevSitSame = prevEtSame && sitKey !== '' && sitKey === _normH(_rArr[ri - 1].situation);
      let etSpan = 1;
      if (!prevEtSame && etKey !== '') {
        while (ri + etSpan < _rArr.length && _normH(_rArr[ri + etSpan].etape) === etKey) etSpan++;
      }
      let sitSpan = 1;
      if (!prevSitSame && sitKey !== '') {
        while (ri + sitSpan < _rArr.length && _normH(_rArr[ri + sitSpan].etape) === etKey && _normH(_rArr[ri + sitSpan].situation) === sitKey) sitSpan++;
      }
      const pairs = __splitRiskPairs(r);
      const rHtml = pairs.map(p => `<div style="line-height:1.45;">${escXml(p.r)}</div>`).join('');
      const gHtml = pairs.map(p => `<div style="line-height:1.45;font-weight:700;">${escXml(p.g)}</div>`).join('');
      const etCell = prevEtSame ? '' : `<td${etSpan > 1 ? ` rowspan="${etSpan}"` : ''} style="vertical-align:middle;text-align:center;font-weight:700;">${escXml(r.etape)}</td>`;
      const sitCell = prevSitSame ? '' : `<td${sitSpan > 1 ? ` rowspan="${sitSpan}"` : ''} style="vertical-align:middle;text-align:center;">${escXml(r.situation)}</td>`;
      const maitCell = prevSitSame ? '' : `<td${sitSpan > 1 ? ` rowspan="${sitSpan}"` : ''} style="vertical-align:middle;">${_fmtMaitH(r.maitrise)}</td>`;
      return `<tr>${etCell}${sitCell}<td style="vertical-align:middle;text-align:center;">${rHtml}</td><td style="vertical-align:middle;text-align:center;">${gHtml}</td>${maitCell}</tr>`;
    }).join('') : '<tr><td colspan="5">&nbsp;</td></tr>';
    if (isCourt) {
      const p8 = [];
      for (let i = 0; i < 4; i++) {
        p8.push(`<tr><td>Mr : ${escXml(persLines[i*2] || '')}</td><td>Mr : ${escXml(persLines[i*2+1] || '')}</td></tr>`);
      }
      return `
      <div class="fo02-paper" style="font-size:10px;">
        <div class="fo02-head">
          <div style="display:flex;align-items:center;justify-content:center;"><img src="${logoSrc}" style="height:32px;object-fit:contain;"></div>
          <div style="text-align:center;font-weight:800;font-size:16px;">Plan de prévention</div>
          <div style="font-size:9.5px;line-height:1.3;"><strong>PS-01/FO-06</strong><br>Version : 01<br>Date de création : 18/07/2016<br>Page : 1/1</div>
        </div>
        <div style="margin:5px 0;"><strong>Date :</strong> ${escXml(fmtFrDate(pp.date))} &nbsp;&nbsp;&nbsp;&nbsp; <strong>Lieu de l'intervention :</strong> ${escXml(pp.lieu)}</div>
        <div style="margin:5px 0;"><strong>Nature de l'opération :</strong> ${escXml(pp.nature)}</div>
        <div style="margin:5px 0;"><strong>Durée de l'opération :</strong> Du : ${escXml(fmtFrDate(pp.dateDebut))} &nbsp;&nbsp; Au : ${pp.dateFin ? escXml(fmtFrDate(pp.dateFin)) : '— (en cours)'}</div>
        <div style="margin:4px 0 6px;"><strong>Horaires normaux de travail :</strong> ${escXml((pp.heureDebut||'08:00') + (pp.heureFin ? ' à ' + pp.heureFin : ' (en cours)'))}</div>
        <table class="fo02-tbl">
          <thead><tr><th colspan="2" style="text-align:center;">Sous-traitant</th></tr></thead>
          <tbody>
            <tr><td><strong>Raison sociale :</strong> ${escXml(pp.entreprise)}</td><td><strong>Tél :</strong> ${escXml(pp.telUrgence || '')}</td></tr>
            <tr><td><strong>Représentant de sous-traitant Mr :</strong> ${escXml(pp.representant)}</td><td><strong>Tél :</strong></td></tr>
            <tr><th colspan="2" style="text-align:center;">Personnel d'intervention</th></tr>
            ${p8.join('')}
          </tbody>
        </table>
        <table class="fo02-tbl" style="margin-top:6px;">
          <thead><tr><th colspan="2" style="text-align:center;">IMACAB</th></tr></thead>
          <tbody>
            <tr><td><strong>Chargé d'opération Mr :</strong> ${escXml(pp.charge)}</td><td><strong>Tél :</strong></td></tr>
            <tr><td><strong>Responsable sécurité Mr :</strong></td><td><strong>Tél :</strong> 8085 / 654</td></tr>
          </tbody>
        </table>
        <div style="margin:6px 0;"><strong><u>Règles d'hygiène et de sécurité pour toute intervention :</u></strong><br>
          Port des équipements de protection individuelle &bull; Interdiction de fumer sauf zones identifiées &bull; Port de la tenue de travail</div>
        <div style="margin:5px 0;"><strong><u>Personne à contacter en cas d'urgence :</u></strong> Nom : ${escXml(pp.contactUrgence || '')} &nbsp;&nbsp; Tél : ${escXml(pp.telUrgence || '')}</div>
        <table class="fo02-tbl"><thead><tr><th>Autorisation de conduite (Nom / Engin / N° permis)</th><th>Autorisation d'habilitation</th><th>Conformité des équipements</th></tr></thead>
          <tbody><tr><td>${escXml(pp.conduite || '—')}</td><td>${escXml(pp.habilitation || '—')}</td><td>${escXml(pp.conformite || '—')}</td></tr></tbody></table>
        <table class="fo02-tbl fo02-sign-bottom" style="margin-top:8px;">
          <thead><tr><th>Visa chargé d'opération</th><th>Visa représentant de sous-traitant</th><th>Visa du Responsable sécurité</th></tr></thead>
          <tbody><tr><td style="height:56px;">&nbsp;</td><td style="height:56px;">&nbsp;</td><td style="height:56px;">&nbsp;</td></tr></tbody>
        </table>
      </div>`;
    }
    const parsedOps = [];
    persLines.forEach(l => l.split(/[;,]+/).map(x => x.trim()).filter(Boolean).forEach(item => {
      let nom = item, org = pp.entreprise || '';
      const mp = item.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
      if (mp) { nom = mp[1].trim(); org = mp[2].trim(); }
      else if (item.includes(' - ')) { const pts = item.split(' - '); nom = pts[0].trim(); org = pts.slice(1).join(' - ').trim(); }
      nom = nom.replace(/^mr\s*:?\s*/i, '').trim();
      if (nom) parsedOps.push({ nom, org });
    }));
    const p9 = [];
    for (let i = 0; i < 3; i++) {
      const cellHtml = c => {
        const op = parsedOps[c];
        return `<td><strong>Mr :</strong> ${escXml(op ? op.nom : '')}<br>Organisme : ${escXml(op ? (op.org || pp.entreprise) : (pp.entreprise || ''))}</td>`;
      };
      p9.push(`<tr>${cellHtml(i*3)}${cellHtml(i*3+1)}${cellHtml(i*3+2)}</tr>`);
    }
    return `
      <div class="fo02-paper pp-multi-paper" style="font-size:10px;">
        <div class="pp-page">
        <div class="fo02-head">
          <div style="display:flex;align-items:center;justify-content:center;"><img src="${logoSrc}" style="height:32px;object-fit:contain;"></div>
          <div style="text-align:center;font-weight:800;font-size:14px;">PV des travaux :<br>Plan de prévention HSE des travaux</div>
          <div style="font-size:9.5px;line-height:1.3;"><strong>PS-01/FO-18</strong><br>Version : 05<br>Date de Màj : 21/07/2025<br>Page : 1/2</div>
        </div>
        <div style="display:flex;justify-content:space-between;margin:5px 0;">
          <span><strong>Date :</strong> ${escXml(fmtFrDate(pp.date))}</span>
          <span><strong>Organisme intervenant :</strong> IMACAB ${pp.organisme==='IMACAB'?'&#9745;':'&#9744;'} &nbsp; Sous-traitant ${pp.organisme!=='IMACAB'?'&#9745;':'&#9744;'}</span>
        </div>
        <table class="fo02-tbl">
          <thead><tr><th>Entreprise extérieure</th><th>Représentant de sous-traitant (nom/Prénom avec cachet)</th><th>Chargé d'opération</th></tr></thead>
          <tbody><tr><td>${escXml(pp.entreprise)}</td><td>${escXml(pp.representant)}</td><td>${escXml(pp.charge)}</td></tr></tbody>
        </table>
        <div style="margin:5px 0;"><strong>Lieu de l'intervention :</strong> ${escXml(pp.lieu)}</div>
        <div style="margin:5px 0;"><strong>Nature de l'opération :</strong> ${escXml(pp.nature)}</div>
        <div style="margin:5px 0;line-height:1.35;"><strong>Etapes et tâches de travail (description de l'opération à effectuer)</strong><div style="margin-top:2px;font-size:9.2px;">${(() => {
          const rList = pp.risks || [];
          if (rList.length) {
            const groups = [];
            rList.forEach(r => {
              const et = String(r.etape || '').trim();
              const sit = String(r.situation || '').trim();
              if (!et && !sit) return;
              const k = et.toLowerCase().replace(/\s+/g, ' ');
              const last = groups[groups.length - 1];
              if (last && last.k === k && k) { if (sit) last.sits.push(sit); }
              else groups.push({ k, et, sits: sit ? [sit] : [] });
            });
            return groups.map(g => (g.et ? `<div style="font-weight:700;margin-top:2px;">${escXml(g.et)}</div>` : '') + g.sits.map(s => `<div style="padding-left:14px;font-weight:400;">${escXml(s)}</div>`).join('')).join('') || '—';
          }
          return (pp.etapes || '').split(/[\r\n]+/).map(s=>s.trim()).filter(Boolean).map(s=>`<div style="font-weight:700;">${escXml(s)}</div>`).join('') || '—';
        })()}</div></div>
        <table class="fo02-tbl">
          <thead><tr><th colspan="3" style="text-align:center;">Personnel intervenant</th></tr></thead>
          <tbody>${p9.join('')}</tbody>
        </table>
        <div style="text-align:center;color:#dc2626;font-weight:700;margin:5px 0;">Horaires de travail : ${escXml(pp.heureDebut || '08:00')}${pp.heureFin ? ' à ' + escXml(pp.heureFin) : ''} &nbsp;|&nbsp; Du ${fmtFrDate(pp.dateDebut)}${pp.dateFin ? ' au ' + fmtFrDate(pp.dateFin) : ' (en cours)'}</div>
        <table class="fo02-tbl">
          <tbody>
            <tr><td><strong>Autorisation de conduite</strong></td><td>${escXml(pp.conduite || '—')}</td></tr>
            <tr><td><strong>Autorisation d'habilitation Électrique</strong></td><td>${escXml(pp.habilitation || '—')}</td></tr>
            <tr><td><strong>Conformité des équipements de travail</strong></td><td>${escXml(pp.conformite || '—')}</td></tr>
          </tbody>
        </table>
        <div style="border:1px solid #0f172a;padding:6px;margin-top:6px;">
          <div style="text-align:center;font-weight:700;">En cas d'incendie, Incident ou d'accident</div>
          <div style="display:flex;justify-content:space-between;margin-top:3px;"><strong>Responsable sécurité : 8085 / 654 (__TEL_DIRECT__)</strong><strong>Infirmier : 8101 / 670</strong></div>
          <div style="color:#dc2626;margin-top:3px;"><strong>Personne à contacter en cas d'urgences :</strong> ${escXml(pp.contactUrgence || pp.urgNom || '')} &nbsp;&nbsp; <strong>Tél :</strong> ${escXml(pp.telUrgence || pp.urgTel || '')}</div>
        </div>
        </div>
        <div class="pp-page-break"></div>
        <div class="pp-page">
        <div class="fo02-head">
          <div style="display:flex;align-items:center;justify-content:center;"><img src="${logoSrc}" style="height:32px;object-fit:contain;"></div>
          <div style="text-align:center;font-weight:800;font-size:14px;">PV des travaux :<br>Plan de prévention HSE des travaux</div>
          <div style="font-size:9.5px;line-height:1.3;"><strong>PS-01/FO-18</strong><br>Version : 05<br>Date de Màj : 21/07/2025<br>Page : 2/2</div>
        </div>
        <div style="font-weight:800;margin:6px 0 4px;">Identification des dangers et évaluation des risques HSE</div>
        <table class="fo02-tbl">
          <thead><tr><th>Étape ou tâche de travail</th><th>Situation dangereuse</th><th>Risque HSE</th><th>Gravité</th><th>Moyen de maîtrise (prévention / protection)</th></tr></thead>
          <tbody>${riskRows}</tbody>
        </table>
        <table class="fo02-tbl" style="margin-top:8px;">
          <thead><tr><th colspan="5" style="text-align:center;">Validation de l'identification des dangers et de l'évaluation des risques HSE</th></tr>
          <tr><th>Date</th><th>Nom/Prénom</th><th>Organisme</th><th>Qualité</th><th>Signature</th></tr></thead>
          <tbody>
            ${(() => {
              const v = pp.validation || {};
              const rows = [
                { r: v.charge || {}, defNom: pp.charge, defOrg: 'IMACAB', q: "Chargé d'opération" },
                { r: v.rep_st || {}, defNom: pp.representant, defOrg: pp.entreprise, q: "Représentant de sous-traitant" },
                { r: v.anim_sst || {}, defNom: pp.animateur || S.animateur, defOrg: 'IMACAB', q: "Animateur SST" },
                { r: v.resp_sst || {}, defNom: pp.respSst || S.respSst, defOrg: 'IMACAB', q: "Responsable SST" }
              ];
              return rows.map(x => `<tr><td>${escXml(x.r.date ? fmtFrDate(x.r.date) : (pp.date ? fmtFrDate(pp.date) : ''))}</td><td>${escXml(x.r.nom || x.defNom || '')}</td><td>${escXml(x.r.org || x.defOrg || '')}</td><td><strong>${x.q}</strong></td><td style="text-align:center;">${x.r.signe ? '<strong>&#10003; Signé</strong>' : ''}</td></tr>`).join('');
            })()}
          </tbody>
        </table>
        <div style="margin-top:6px;font-size:9.5px;line-height:1.35;">
          <strong>Je soussigné Monsieur</strong> ${escXml(pp.representant)} <strong>Représentant de l'entreprise</strong> ${escXml(pp.entreprise)}<br>
          Je m'engage à : Respecter les règles SST conformément au Code du travail marocain ; Appliquer les exigences du standard HSE d'IMACAB ; Mettre en œuvre les modalités convenues dans le présent plan de prévention.
          <div class="fo02-sign-bottom" style="display:flex;justify-content:space-between;margin-top:12px;padding-bottom:20px;"><strong>Date : ${escXml(pp.engDate ? fmtFrDate(pp.engDate) : fmtFrDate(pp.date))}</strong><strong>Visa et cachet${pp.engCachet ? ' &#10003;' : ''}</strong></div>
        </div>
        </div>
      </div>`;
  }

function parsePeopleLines(raw, defOrg) {
    const out = [];
    if (Array.isArray(raw)) {
      raw.forEach(item => {
        if (!item) return;
        if (typeof item === 'object') {
          const nom = String(item.nom || item.name || '').trim();
          const org = String(item.org || item.organisme || defOrg || '').trim();
          if (nom) out.push({ nom, org });
        } else {
          parsePeopleLines(String(item), defOrg).forEach(x => out.push(x));
        }
      });
      return out;
    }
    String(raw || '').split(/[\r\n;,]+/).map(s => s.trim()).filter(Boolean).forEach(line => {
      let nom = line, org = defOrg || '';
      const mParen = line.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
      if (mParen) { nom = mParen[1].trim(); org = mParen[2].trim(); }
      else if (line.includes(' - ')) { const pts = line.split(' - '); nom = pts[0].trim(); org = pts.slice(1).join(' - ').trim(); }
      else if (line.includes('|')) { const pts = line.split('|'); nom = pts[0].trim(); org = pts.slice(1).join(' ').trim(); }
      nom = nom.replace(/^mr\s*:?\s*/i, '').trim();
      if (nom) out.push({ nom, org });
    });
    return out;
  }

function parsePipeRows(raw, nCols) {
    const lines = Array.isArray(raw) ? raw : String(raw || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    return lines.map(l => {
      if (typeof l === 'object' && l) {
        return Array.from({ length: nCols }, (_, i) => String(l[i] || Object.values(l)[i] || '').trim());
      }
      const pts = String(l).split('|').map(s => s.trim());
      return Array.from({ length: nCols }, (_, i) => pts[i] || '');
    }).filter(r => r.some(Boolean));
  }

const PERMIS_SVG = {
    fire: '<svg viewBox="0 0 40 40" width="32" height="32"><polygon points="20,3 37,35 3,35" fill="#fef08a" stroke="#dc2626" stroke-width="2.5"/><path d="M20 13c2 4 6 6 5 12a5 5 0 0 1-10 0c0-3 2-5 3-7 0 2 1 3 2 3-1-3 0-6 0-8z" fill="#dc2626"/></svg>',
    extinguisher: '<svg viewBox="0 0 40 40" width="32" height="32"><rect x="3" y="3" width="34" height="34" rx="5" fill="#dc2626"/><rect x="14" y="13" width="10" height="19" rx="3" fill="#fff"/><rect x="17" y="9" width="4" height="4" fill="#fff"/><path d="M19 10h8l3 4" stroke="#fff" stroke-width="2.2" fill="none"/><text x="19" y="26" font-size="6.5" font-weight="900" text-anchor="middle" fill="#dc2626">CO2</text></svg>',
    welding: '<svg viewBox="0 0 40 40" width="32" height="32"><circle cx="20" cy="20" r="17" fill="#1d4ed8"/><rect x="11" y="10" width="18" height="20" rx="4" fill="#0f172a" stroke="#fff" stroke-width="1.8"/><rect x="14" y="14" width="12" height="6" rx="1.5" fill="#93c5fd"/></svg>',
    helmet: '<svg viewBox="0 0 40 40" width="32" height="32"><circle cx="20" cy="20" r="17" fill="#1d4ed8"/><path d="M10 23c0-7 4-11 10-11s10 4 10 11H10z" fill="#fff"/><rect x="8" y="23" width="24" height="3.5" rx="1.5" fill="#fff"/><rect x="18" y="10" width="4" height="6" rx="1" fill="#93c5fd"/></svg>',
    harness: '<svg viewBox="0 0 40 40" width="32" height="32"><circle cx="20" cy="20" r="17" fill="#1d4ed8"/><circle cx="20" cy="11" r="3.2" fill="#fff"/><path d="M15 16h10l-1 14h-3v-6h-2v6h-3z" fill="#fff"/><path d="M15 17l10 6M25 17l-10 6" stroke="#1d4ed8" stroke-width="1.6"/></svg>',
    gloves: '<svg viewBox="0 0 40 40" width="32" height="32"><circle cx="20" cy="20" r="17" fill="#1d4ed8"/><path d="M14 29v-9l-2-4 2-1 2 4v-7h2v7h2v-8h2v8h2v-6h2v15z" fill="#fff"/></svg>',
    glasses: '<svg viewBox="0 0 40 40" width="32" height="32"><circle cx="20" cy="20" r="17" fill="#1d4ed8"/><rect x="9" y="16" width="9" height="7" rx="2" fill="#fff"/><rect x="22" y="16" width="9" height="7" rx="2" fill="#fff"/><line x1="18" y1="19" x2="22" y2="19" stroke="#fff" stroke-width="2.2"/></svg>',
    shoes: '<svg viewBox="0 0 40 40" width="32" height="32"><circle cx="20" cy="20" r="17" fill="#1d4ed8"/><path d="M11 14h7v8l8 2v4H11z" fill="#fff"/><rect x="11" y="28" width="15" height="2.5" fill="#93c5fd"/></svg>',
    lockout: '<svg viewBox="0 0 40 40" width="32" height="32"><polygon points="20,3 37,35 3,35" fill="#facc15" stroke="#0f172a" stroke-width="2.2"/><path d="M21 13l-5 9h5l-2 8 6-10h-5z" fill="#0f172a"/></svg>',
    padlock: '<svg viewBox="0 0 40 40" width="32" height="32"><circle cx="20" cy="20" r="17" fill="#dc2626"/><path d="M15 18v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#fff" stroke-width="2.5"/><rect x="12" y="18" width="16" height="11" rx="2" fill="#fff"/><circle cx="20" cy="23.5" r="2" fill="#dc2626"/></svg>'
  };

function renderPermisPictosBar(items) {
    return `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center;border:1px solid #0f172a;padding:4px 6px;margin:4px 0;background:#f8fafc;">
      ${items.map(([k, lbl]) => `<div style="display:flex;flex-direction:column;align-items:center;font-size:8px;font-weight:700;min-width:52px;text-align:center;">${PERMIS_SVG[k] || ''}<span>${escXml(lbl)}</span></div>`).join('')}
    </div>`;
  }

function buildPermisPaperHtml(pm) {
    const meta = PERMIS_META[pm.type] || { title: pm.type, code: 'PS-01', ver: '01', maj: '2024' };
    const ex = pm.extra || {};
    const logoSrc = 'data:image/png;base64,' + OFFICIAL_MEDIA_B64.logo;
    const chk = (arr, val) => (Array.isArray(arr) && arr.some(x => String(x).toLowerCase().includes(String(val).toLowerCase()))) ? '&#9745;' : '&#9744;';
    const renderChkList = (arr, opts) => opts.map(([key, lbl]) => `${chk(arr, key)} ${escXml(lbl)}`).join(' &nbsp;&nbsp; ');
    const eqList = String(pm.equipe || '').split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
    const hdr = `
      <div class="fo02-head">
        <div style="display:flex;align-items:center;justify-content:center;"><img src="${logoSrc}" style="height:30px;object-fit:contain;"></div>
        <div style="text-align:center;font-weight:800;font-size:15px;">${escXml(meta.title)}</div>
        <div style="font-size:9.5px;line-height:1.3;"><strong>${meta.code}</strong><br>Version : ${meta.ver}<br>Date de màj : ${meta.maj}<br>Page : 1/1</div>
      </div>`;

    if (pm.type === 'CHIMIQUE') {
      const ghsMap = [
        ['toxique', 'Produit toxique'],
        ['irritant', 'Produit irritant'],
        ['inflammable', 'Produit inflammable'],
        ['comburant', 'Produit comburant'],
        ['explosif', 'Produit explosif'],
        ['environnement', "Produit dangereux pour l'environnement"],
        ['corrosif', 'Produit corrosif'],
        ['pression', 'Produit sous pression']
      ];
      const ghsCells = ghsMap.map(([k, lbl]) => `
        <div class="ghs-cell">
          <img src="data:image/png;base64,${OFFICIAL_MEDIA_B64[k]}" alt="${escXml(lbl)}">
          <div><strong>${escXml(lbl)}</strong></div>
          <div style="font-size:12px;">${chk(ex.ghs, k)}</div>
        </div>`).join('');
      const chPrevArr = Array.isArray(ex.prevention) ? ex.prevention : ['Consignation', 'Arrêt machine', 'Balisage', 'Suivi animateur SST'];
      return `
      <div class="fo02-paper" style="font-size:10px;">
        ${hdr}
        <table class="fo02-tbl">
          <thead><tr><th colspan="4" style="text-align:center;">Demandeur</th></tr></thead>
          <tbody><tr><td><strong>Date :</strong> ${fmtFrDate(pm.dateDebut)}</td><td><strong>Heure :</strong> ${escXml(pm.heureDebut)}</td><td><strong>Nom et Prénom :</strong> ${escXml(pm.demandeur)}</td><td><strong>Service :</strong> ${escXml(pm.service)}</td></tr></tbody>
        </table>
        <table class="fo02-tbl" style="margin-top:5px;">
          <thead><tr><th colspan="2" style="text-align:center;">Informations concernant le produit</th></tr></thead>
          <tbody>
            <tr><td><strong>Nom du produit :</strong> ${escXml(ex.produit || '—')}</td><td><strong>Quantité demandée :</strong> ${escXml(ex.qte || '—')} L</td></tr>
            <tr><td><strong>Nature des travaux :</strong></td><td>${escXml(pm.nature)}</td></tr>
            <tr><td><strong>Lieu d'utilisation :</strong></td><td>${escXml(pm.lieu)}</td></tr>
            <tr><td><strong>Nom(s) utilisateur(s) :</strong></td><td>${escXml(eqList.join(' / ') || '—')}</td></tr>
            <tr><td><strong>Date début :</strong> ${fmtFrDate(pm.dateDebut)}</td><td><strong>Heure début :</strong> ${escXml(pm.heureDebut)}</td></tr>
          </tbody>
        </table>
        <div style="border:1px solid #0f172a;padding:6px;margin-top:5px;">
          <div style="text-align:center;font-weight:700;border-bottom:1px solid #0f172a;padding-bottom:3px;">Service sécurité — Identification des pictogrammes de danger</div>
          <div class="ghs-grid-8">${ghsCells}</div>
          <div style="color:#dc2626;font-weight:700;margin-top:5px;">Risques identifiés :</div>
          <div style="display:flex;flex-wrap:wrap;gap:3px 12px;margin-top:2px;line-height:1.35;">${CHIMIQUE_OPTS.risques.map(lbl => `<span>${permisHasVal(ex.risques, lbl) ? '☑' : '☐'} ${escXml(lbl)}</span>`).join('')}</div>
          <div style="border:1px solid #94a3b8;padding:2px 5px;margin-top:2px;font-size:9px;">${ex.risquesAutre ? '☑ ' : '☐ '}Autre à préciser : ${escXml(ex.risquesAutre || '')}</div>
          <div style="color:#15803d;font-weight:700;margin-top:5px;">Moyens de prévention et/ou de protection :</div>
          <div style="display:flex;flex-wrap:wrap;gap:3px 12px;margin-top:2px;line-height:1.35;">${CHIMIQUE_OPTS.prevention.map(lbl => `<span>${permisHasVal(chPrevArr, lbl) ? '☑' : '☐'} ${escXml(lbl)}</span>`).join('')}</div>
          <div style="border:1px solid #94a3b8;padding:2px 5px;margin-top:2px;font-size:9px;">${ex.preventionAutre ? '☑ ' : '☐ '}Autre à préciser : ${escXml(ex.preventionAutre || '')}</div>
          <div style="color:#15803d;font-weight:700;margin-top:5px;">Moyens de première intervention en cas d'incendie :</div>
          <div>Type(s) et nombre(s) d'extincteur(s) : <strong>${escXml(ex.extincteur || '—')}</strong></div>
          <div style="color:#15803d;font-weight:700;margin-top:5px;">EPI à utilisés :</div>
          <div style="display:flex;flex-wrap:wrap;gap:3px 12px;margin-top:2px;line-height:1.35;">${CHIMIQUE_OPTS.epi.map(lbl => `<span>${permisHasVal(Array.isArray(ex.epiList) ? ex.epiList : (ex.epi ? String(ex.epi).split(',') : []), lbl) ? '☑' : '☐'} ${escXml(lbl)}</span>`).join('')}</div>
          <div style="font-size:9px;margin-top:2px;">Autre EPI à préciser : ${escXml(ex.epiAutre || '')}</div>
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-top:5px;border-top:1px solid #cbd5e1;padding-top:4px;">
            <span><strong>Date fin :</strong> ${fmtFrDate(pm.dateFin)}</span><span><strong>Heure fin :</strong> ${escXml(pm.heureFin)}</span>
            <span><strong>Qté restante :</strong> ${escXml(ex.restant || '—')} L &nbsp; ${permisHasVal(ex.restantType, 'Matière première') ? '☑' : '☐'} Matière première &nbsp; ${permisHasVal(ex.restantType, 'Déchet') ? '☑' : '☐'} Déchet</span>
            <span><strong>Zone stockage :</strong> ${escXml(ex.stockage || '—')}</span>
          </div>
        </div>
        <div class="fo02-sign-bottom">
          <div style="text-align:center;color:#dc2626;font-weight:700;margin:6px 0;text-decoration:underline;">N.B : Le permis ne sera opérationnel qu'après la validation du service SST</div>
          <table class="fo02-tbl"><thead><tr><th>Visa demandeur des travaux</th><th>Visa service sécurité</th></tr></thead><tbody><tr><td style="height:48px;">&nbsp;</td><td style="height:48px;">Nom/Prénom :</td></tr></tbody></table>
        </div>
      </div>`;
    }

    if (pm.type === 'FEU') {
      const hasVal = (arr, label) => {
        if (!Array.isArray(arr)) return false;
        const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const t = norm(label);
        return arr.some(x => {
          const sx = norm(x);
          return sx === t || (sx.length >= 6 && (t.includes(sx) || sx.includes(t)));
        });
      };
      const chkGrid = (opts, selected, autreVal) =>
        `<div style="display:flex;flex-wrap:wrap;gap:3px 12px;margin-top:2px;line-height:1.35;">` +
        opts.map(lbl => `<span>${hasVal(selected, lbl) ? '☑' : '☐'} ${escXml(lbl)}</span>`).join('') +
        `</div>` +
        `<div style="border:1px solid #94a3b8;padding:2px 5px;margin-top:3px;min-height:18px;font-size:9.2px;">${autreVal ? '☑ ' : '☐ '}Autre à préciser : ${escXml(autreVal || '')}</div>`;
      const fTrav = Array.isArray(ex.travaux) ? ex.travaux : [];
      const fRisq = Array.isArray(ex.risques) ? ex.risques : [];
      const fDom = Array.isArray(ex.dommages) ? ex.dommages : [];
      const fPrev = Array.isArray(ex.prevention) ? ex.prevention : [];
      const fEpi = Array.isArray(ex.epiList) ? ex.epiList : (ex.epi ? String(ex.epi).split(',').map(s => s.trim()) : []);
      return `
      <div class="fo02-paper" style="font-size:9.4px;line-height:1.3;">
        ${hdr}
        <div style="color:#1d4ed8;font-weight:700;text-decoration:underline;margin:4px 0 2px;">DEMANDE DE TRAVAUX</div>
        <div><strong>Ordre de travail donné par :</strong> Mr : ${escXml(pm.demandeur)} &nbsp;&nbsp; <strong>Fonction :</strong> ${escXml(pm.service)} &nbsp;&nbsp; <strong>Bon maintenance N° :</strong> ${escXml(pm.bon || '*****')}</div>
        <div><strong>Lieu d'intervention :</strong> ${escXml(pm.lieu)}</div>
        <div><strong>Nature de travail :</strong> ${escXml(pm.nature)}</div>
        <div style="color:#1d4ed8;font-weight:700;text-decoration:underline;margin:5px 0 2px;">EXECUTION DES TRAVAUX</div>
        <div><strong>Service d'intervention :</strong> ${escXml(pm.service)}</div>
        <div><strong>Travaux exécutés par :</strong> ${FEU_OPTS.travaux.map(lbl => `${hasVal(fTrav, lbl) ? '☑' : '☐'} ${escXml(lbl)}`).join(' &nbsp;&nbsp; ')} &nbsp;&nbsp; ${ex.travauxAutre ? '☑' : '☐'} Autre à préciser : ${escXml(ex.travauxAutre || '')}</div>
        <div style="margin-top:2px;"><strong>Date et heure début :</strong> le ${fmtFrDate(pm.dateDebut)} à ${escXml(pm.heureDebut)} &nbsp;&nbsp;&nbsp; <strong>Date et heure fin :</strong> le ${fmtFrDate(pm.dateFin)} à ${escXml(pm.heureFin)}</div>
        <div><strong>Équipe d'intervention : Nom &amp; Prénom</strong><br>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 18px;margin-top:3px;">
            <div>- Mr : <span style="display:inline-block;min-width:155px;border-bottom:1px dotted #334155;padding:0 3px;">${escXml(eqList[0] || '') || '&nbsp;'}</span></div>
            <div>- Mr : <span style="display:inline-block;min-width:155px;border-bottom:1px dotted #334155;padding:0 3px;">${escXml(eqList[1] || '') || '&nbsp;'}</span></div>
            <div>- Mr : <span style="display:inline-block;min-width:155px;border-bottom:1px dotted #334155;padding:0 3px;">${escXml(eqList[2] || '') || '&nbsp;'}</span></div>
            <div>- Mr : <span style="display:inline-block;min-width:155px;border-bottom:1px dotted #334155;padding:0 3px;">${escXml(eqList[3] || '') || '&nbsp;'}</span></div>
          </div>
        </div>
        <div style="color:#1d4ed8;font-weight:700;text-decoration:underline;margin:5px 0 2px;">SERVICE SECURITE</div>
        <div style="border:1px solid #0f172a;padding:5px 7px;">
          <div style="color:#dc2626;font-weight:700;">Risques identifiés :</div>
          ${chkGrid(FEU_OPTS.risques, fRisq, ex.risquesAutre)}
          <div style="color:#dc2626;font-weight:700;margin-top:5px;">Risques et/ou dommages potentiels :</div>
          ${chkGrid(FEU_OPTS.dommages, fDom, ex.dommagesAutre)}
          <div style="color:#15803d;font-weight:700;margin-top:5px;">Moyens de prévention et/ou de protection :</div>
          ${chkGrid(FEU_OPTS.prevention, fPrev, ex.preventionAutre)}
          <div style="color:#15803d;font-weight:700;margin-top:5px;">EPI à utilisés :</div>
          <div style="display:flex;flex-wrap:wrap;gap:3px 14px;margin-top:2px;">
            ${FEU_OPTS.epi.map(lbl => `<span>${hasVal(fEpi, lbl) ? '☑' : '☐'} ${escXml(lbl)}</span>`).join('')}
          </div>
          <div style="margin-top:2px;">Autre EPI à préciser : ${escXml(ex.epiAutre || '')}</div>
          <div style="color:#15803d;font-weight:700;margin-top:5px;">Moyens de première intervention en cas d'incendie :</div>
          <div>Type(s) et nombre(s) d'extincteur(s) : <strong>${escXml(ex.extincteur || 'Type CO2 (5 KG)')}</strong></div>
        </div>
        <div class="fo02-sign-bottom">
          <div style="text-align:center;color:#dc2626;font-weight:700;margin:5px 0;text-decoration:underline;">N.B : Le permis de feu ne sera opérationnel qu'après la validation du service SST</div>
          <table class="fo02-tbl"><thead><tr><th>Visa demandeur des travaux</th><th>Visa du Chargé de l'opération</th><th>Visa service sécurité</th></tr></thead><tbody><tr><td style="height:42px;">&nbsp;</td><td>&nbsp;</td><td>Nom/Prénom :</td></tr></tbody></table>
          <div style="font-size:8.6px;margin-top:4px;"><strong style="color:#dc2626;text-decoration:underline;">En cas d'urgence :</strong> Responsable sécurité : 8085 / 654 &nbsp; Infirmier : 8101 / 670 &nbsp; Ligne directe pompiers : 8029 &nbsp; Ligne ambulance : 8018 (__TEL_DIRECT__)</div>
        </div>
      </div>`;
    }

    if (pm.type === 'HAUTEUR') {
      const hMat = Array.isArray(ex.materiels) ? ex.materiels : [];
      const hRisq = Array.isArray(ex.risques) ? ex.risques : [];
      const hPrev = Array.isArray(ex.prevention) ? ex.prevention : [];
      const hEpi = Array.isArray(ex.epiList) ? ex.epiList : (ex.epi ? String(ex.epi).split(',').map(s => s.trim()) : []);
      const hChkGrid = (opts, sel, autre) =>
        `<div style="display:flex;flex-wrap:wrap;gap:3px 12px;margin-top:2px;line-height:1.35;">${opts.map(lbl => `<span>${permisHasVal(sel, lbl) ? '☑' : '☐'} ${escXml(lbl)}</span>`).join('')}</div>` +
        `<div style="border:1px solid #94a3b8;padding:2px 5px;margin-top:2px;font-size:9px;">${autre ? '☑ ' : '☐ '}Autre à préciser : ${escXml(autre || '')}</div>`;
      return `
      <div class="fo02-paper" style="font-size:9.3px;line-height:1.3;">
        ${hdr}
        <table class="fo02-tbl">
          <thead><tr><th colspan="4" style="text-align:center;">Demandeur de travaux</th></tr></thead>
          <tbody>
            <tr><td colspan="4"><strong>Service / sous-traitant :</strong> ${escXml(pm.service)}</td></tr>
            <tr><td><strong>Date de la demande :</strong> ${fmtFrDate(pm.dateDebut)}</td><td><strong>Heure :</strong> ${escXml(pm.heureDebut)}</td><td><strong>Mr :</strong> ${escXml(pm.demandeur)}</td><td><strong>Fonction :</strong></td></tr>
            <tr><td colspan="4"><strong>Zone d'intervention :</strong> ${escXml(pm.lieu)}</td></tr>
            <tr><td colspan="4"><strong>Nature de travaux :</strong> ${escXml(pm.nature)}</td></tr>
          </tbody>
        </table>
        <div style="text-align:center;color:#dc2626;font-weight:700;margin:4px 0;">N.B : Le permis ne sera opérationnel qu'après la validation du service SST</div>
        <table class="fo02-tbl">
          <thead><tr><th colspan="3" style="text-align:center;">Exécution de travaux</th></tr></thead>
          <tbody>
            <tr><td colspan="3"><strong>Service / sous-traitant :</strong> ${escXml(pm.service)}</td></tr>
            <tr><td><strong>Date d'exécution :</strong> ${fmtFrDate(pm.dateDebut)}</td><td><strong>Heure début :</strong> ${escXml(pm.heureDebut)}</td><td><strong>Heure fin :</strong> ${escXml(pm.heureFin)}</td></tr>
            <tr><td colspan="3"><strong>Équipe d'intervention :</strong> ${eqList.length ? eqList.map(n => 'Mr : ' + escXml(n)).join(' &nbsp;|&nbsp; ') : '—'}</td></tr>
            <tr><td colspan="2"><strong>Chargé d'opération Mr :</strong> ${escXml(pm.charge)}</td><td><strong>Représentant de sous-traitant Mr :</strong></td></tr>
            <tr><td colspan="3"><strong>Matériels utilisés :</strong> ${HAUTEUR_OPTS.materiels.map(lbl => `${permisHasVal(hMat, lbl) ? '☑' : '☐'} ${escXml(lbl)}`).join(' &nbsp;&nbsp; ')} &nbsp;&nbsp; ${ex.materielsAutre ? '☑' : '☐'} Autre matériel à préciser : ${escXml(ex.materielsAutre || '')}</td></tr>
          </tbody>
        </table>
        <table class="fo02-tbl" style="margin-top:4px;">
          <thead><tr><th style="text-align:center;">Service sécurité</th></tr></thead>
          <tbody>
            <tr><td><strong style="color:#dc2626;">Risques identifiés :</strong>${hChkGrid(HAUTEUR_OPTS.risques, hRisq, ex.risquesAutre)}</td></tr>
            <tr><td><strong style="color:#15803d;">Moyens de prévention et/ou de protection :</strong>${hChkGrid(HAUTEUR_OPTS.prevention, hPrev, ex.preventionAutre)}</td></tr>
            <tr><td><strong style="color:#15803d;">EPI à utilisés :</strong><div style="display:flex;flex-wrap:wrap;gap:3px 12px;margin-top:2px;line-height:1.35;">${HAUTEUR_OPTS.epi.map(lbl => `<span>${permisHasVal(hEpi, lbl) ? '☑' : '☐'} ${escXml(lbl)}</span>`).join('')}</div><div style="font-size:9px;margin-top:2px;">Autre EPI à préciser : ${escXml(ex.epiAutre || '')}</div></td></tr>
          </tbody>
        </table>
        <div class="fo02-sign-bottom">
          <table class="fo02-tbl" style="margin-top:5px;"><thead><tr><th>Visa demandeur des travaux</th><th>Visa du Chargé de l'opération</th><th>Visa service sécurité</th></tr></thead><tbody><tr><td style="height:42px;">&nbsp;</td><td>&nbsp;</td><td>Nom/Prénom :</td></tr></tbody></table>
          <div style="font-size:8.6px;margin-top:4px;"><strong style="color:#dc2626;text-decoration:underline;">En cas d'urgence :</strong> Responsable sécurité : 8085 / 654 &nbsp; Infirmier : 8101 / 670 &nbsp; Ligne directe pompiers : 8029 &nbsp; Ligne ambulance : 8018 (__TEL_DIRECT__)</div>
        </div>
      </div>`;
    }

    if (pm.type === 'NETTOYAGE') {
      const nPrev = Array.isArray(ex.prevention) ? ex.prevention : ['Consignation machine', "Arrêt d'urgence", 'Port des EPI'];
      return `
      <div class="fo02-paper" style="font-size:10px;">
        ${hdr}
        <table class="fo02-tbl">
          <thead><tr><th colspan="4" style="text-align:center;">Demandeur (chargé d'opération)</th></tr></thead>
          <tbody><tr><td><strong>Date :</strong> ${fmtFrDate(pm.dateDebut)}</td><td><strong>Heure :</strong> ${escXml(pm.heureDebut)}</td><td><strong>Nom et Prénom :</strong> ${escXml(pm.demandeur)}</td><td><strong>Service :</strong> ${escXml(pm.service)}</td></tr></tbody>
        </table>
        <table class="fo02-tbl" style="margin-top:5px;">
          <thead><tr><th colspan="3" style="text-align:center;">Informations concernant l'intervention</th></tr></thead>
          <tbody>
            <tr><td><strong>Machine/zone :</strong> ${escXml(pm.lieu)}</td><td><strong>Date début :</strong> ${fmtFrDate(pm.dateDebut)}</td><td><strong>Heure début :</strong> ${escXml(pm.heureDebut)}</td></tr>
            <tr><td><strong>Équipement(s) à nettoyer :</strong></td><td colspan="2">${escXml(ex.equipements || pm.nature)}</td></tr>
            <tr><td><strong>Matériels et produits à utiliser :</strong></td><td colspan="2">${escXml(ex.produits || '—')}</td></tr>
            <tr><td><strong>Équipe d'intervention :</strong></td><td colspan="2">${escXml(eqList.join(' | ') || '—')}</td></tr>
          </tbody>
        </table>
        <table class="fo02-tbl" style="margin-top:5px;">
          <thead><tr><th colspan="3" style="text-align:center;">Service sécurité — Identification et analyse des dangers</th></tr></thead>
          <tbody>
            <tr><td colspan="3"><strong>Mesures préventives :</strong> ${renderChkList(nPrev, [['Consignation','Consignation machine'],["Arrêt d'urgence","Arrêt d'urgence vérifié"],['Balisage','Balisage zone'],['Refroidissement','Refroidissement équipement'],['EPI','Port des EPI obligatoires']])}</td></tr>
            <tr><td colspan="3" style="min-height:46px;"><strong>Dangers identifiés :</strong> ${escXml(ex.dangers || 'Consignation / arrêt machine vérifié avant nettoyage.')}</td></tr>
            <tr><td colspan="2"><strong>EPI à utiliser :</strong> ${escXml(ex.epi || 'Gants, Lunettes, Chaussures de sécurité')}</td><td><strong>Date/Heure fin :</strong> ${fmtFrDate(pm.dateFin)} ${escXml(pm.heureFin)}</td></tr>
          </tbody>
        </table>
        ${renderPermisPictosBar([['padlock','Consignation'],['gloves','Gants'],['glasses','Lunettes'],['shoes','Chaussures']])}
        <div class="fo02-sign-bottom">
          <div style="text-align:center;font-weight:700;margin:6px 0;text-decoration:underline;">N.B : Le permis de nettoyage des machines ne sera opérationnel qu'après la validation du service sécurité</div>
          <table class="fo02-tbl"><thead><tr><th>Visa du demandeur</th><th>Visa de l'animateur sécurité</th><th>Visa du responsable sécurité</th></tr></thead><tbody><tr><td style="height:48px;">&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr></tbody></table>
        </div>
      </div>`;
    }

    if (pm.type === 'CONSIGNATION') {
      const cTypes = Array.isArray(ex.types) ? ex.types : [];
      const cElec = Array.isArray(ex.elecChecks) ? ex.elecChecks : (Array.isArray(ex.checks) ? ex.checks : []);
      const cMeca = Array.isArray(ex.mecaChecks) ? ex.mecaChecks : (Array.isArray(ex.checks) ? ex.checks : []);
      const cMat = Array.isArray(ex.materiels) ? ex.materiels : [];
      const cEpi = Array.isArray(ex.epiList) ? ex.epiList : (ex.epi ? String(ex.epi).split(',').map(s => s.trim()) : []);
      return `
      <div class="fo02-paper" style="font-size:9.3px;line-height:1.3;">
        ${hdr}
        <div style="display:flex;justify-content:space-around;font-weight:700;margin:4px 0;">
          <span>${permisHasVal(cTypes, 'électrique') ? '☑' : '☐'} Consignation électrique</span>
          <span>${permisHasVal(cTypes, 'mécanique') ? '☑' : '☐'} Consignation mécanique</span>
        </div>
        <table class="fo02-tbl">
          <thead><tr><th colspan="3" style="text-align:center;">Consignation — Chargé(s) de consignation</th></tr></thead>
          <tbody>
            <tr><td colspan="3"><strong>Nom / Prénom &amp; Fonction :</strong> ${escXml(ex.chargeCons || pm.charge)}</td></tr>
            <tr><td><strong>Date de consignation :</strong> ${fmtFrDate(pm.dateDebut)}</td><td><strong>Heure :</strong> ${escXml(pm.heureDebut)}</td><td><strong>Demande maintenance N° :</strong> ${escXml(pm.bon || '—')}</td></tr>
            <tr><td colspan="3"><strong>Zone d'intervention :</strong> ${escXml(pm.lieu)}</td></tr>
            <tr><td colspan="3"><strong>Nature de travaux :</strong> ${escXml(pm.nature)}</td></tr>
            <tr><td colspan="3"><strong>Matériel(s) ou équipement(s) à consigner :</strong> ${escXml(ex.equipement || '—')}</td></tr>
            <tr><td colspan="3"><strong>Partie électrique :</strong><div style="display:flex;flex-wrap:wrap;gap:2px 12px;margin-top:2px;">${CONSIGNATION_OPTS.elecChecks.map(lbl => `<span>${permisHasVal(cElec, lbl) ? '☑' : '☐'} ${escXml(lbl)}</span>`).join('')}</div></td></tr>
            <tr><td colspan="3"><strong>Partie mécanique :</strong><div style="display:flex;flex-wrap:wrap;gap:2px 12px;margin-top:2px;">${CONSIGNATION_OPTS.mecaChecks.map(lbl => `<span>${permisHasVal(cMeca, lbl) ? '☑' : '☐'} ${escXml(lbl)}</span>`).join('')}</div><div style="font-size:9px;margin-top:2px;">${ex.consAutre ? '☑ ' : '☐ '}Autre(s) à préciser : ${escXml(ex.consAutre || '')}</div></td></tr>
          </tbody>
        </table>
        <table class="fo02-tbl" style="margin-top:4px;">
          <thead><tr><th colspan="2" style="text-align:center;">Exécution de travaux</th></tr></thead>
          <tbody>
            <tr><td><strong>Service / sous-traitant :</strong> ${escXml(pm.service)}</td><td><strong>Chargé d'opération Mr :</strong> ${escXml(pm.charge)}</td></tr>
            <tr><td><strong>Date d'exécution :</strong> ${fmtFrDate(pm.dateDebut)}</td><td><strong>Heure début :</strong> ${escXml(pm.heureDebut)}</td></tr>
            <tr><td colspan="2"><strong>Équipe d'intervention :</strong> ${eqList.length ? eqList.map(n => 'Mr : ' + escXml(n)).join(' &nbsp;|&nbsp; ') : '—'}</td></tr>
            <tr><td colspan="2"><strong>Matériels utilisés :</strong> ${CONSIGNATION_OPTS.materiels.map(lbl => `${permisHasVal(cMat, lbl) ? '☑' : '☐'} ${escXml(lbl)}`).join(' &nbsp;&nbsp; ')} &nbsp;&nbsp; ${ex.materielsAutre ? '☑' : '☐'} Autre outillage : ${escXml(ex.materielsAutre || '')}</td></tr>
            <tr><td colspan="2"><strong>EPI à utilisés :</strong> ${CONSIGNATION_OPTS.epi.map(lbl => `${permisHasVal(cEpi, lbl) ? '☑' : '☐'} ${escXml(lbl)}`).join(' &nbsp;&nbsp; ')} &nbsp;&nbsp; Autre EPI : ${escXml(ex.epiAutre || '')}</td></tr>
          </tbody>
        </table>
        <div style="border:1px solid #0f172a;padding:5px;margin-top:4px;"><strong>Déconsignation :</strong> Le Chargé de consignation certifie que la déconsignation de l'ouvrage a été réalisée : ${escXml(ex.deconsignation || 'En attente de fin des travaux')}</div>
        <div class="fo02-sign-bottom">
          <div style="text-align:center;font-weight:700;margin:4px 0;text-decoration:underline;">N.B : Le permis de consignation / déconsignation ne sera opérationnel qu'après la validation du service SST</div>
          <table class="fo02-tbl"><thead><tr><th>Visa consignation électrique</th><th>Visa consignation mécanique</th><th>Visa Chargé d'opération</th><th>Visa service sécurité</th></tr></thead><tbody><tr><td style="height:40px;">&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>Nom/Prénom :</td></tr></tbody></table>
          <div style="font-size:8.6px;margin-top:4px;"><strong style="color:#dc2626;text-decoration:underline;">En cas d'urgence :</strong> Responsable sécurité : 8085 / 654 &nbsp; Infirmier : 8101 / 670 &nbsp; Ligne directe pompiers : 8029 &nbsp; Ligne ambulance : 8018</div>
        </div>
      </div>`;
    }

    const hSec = [
      "Etat des sangles (coupures, usure, brûlures, traces de produits chimiques, dommages divers)",
      "Etat des coutures de sécurité (fils coupés, distendus, usés)",
      "Etat des anneaux d'accrochage (déformation, marque, usure, corrosion)",
      "Etat des boucles de fermeture (déformation, marque, usure, corrosion)",
      "Compatibilité et état du connecteur",
      "Etat des protections (gaine tubulaire pontet, protection cuisses)",
      "Vérification du bon passage de la sangle dans la boucle de fermeture"
    ];
    const hConf = [
      "Etat du dosseret, tours de cuisse, gilet, plaque dorsale, écarteur, porte matériel, passants",
      "Etat des coutures de maintien",
      "Fonctionnement des boucles de réglage"
    ];
    const lArr = [
      "Etat de la corde (coupure, usure générale, point dur, point mou, brûlure)",
      "Etat des coutures de sécurité (fils coupés, déchirés, distendus, usés)",
      "Etat des mousquetons (déformé, marqué, fissuré, usé, corrodé)",
      "Compatibilité des connecteurs (mousquetons)"
    ];
    const aArr = [
      "Etat de la sangle (coupure, usure, brûlure)",
      "Etat des coutures de sécurité (fils coupés, déchirés, distendus, usés)",
      "Etat des mousquetons (déformé, marqué, fissuré, usé, corrodé)",
      "Etat des éléments de verrouillage (rivet, vis d'assemblage)"
    ];
    const mkRow = (lbl, koArr, key) => {
      const isKo = Array.isArray(koArr) && koArr.includes(key);
      return `<tr><td colspan="2">${escXml(lbl)}</td><td style="text-align:center;font-weight:700;">${isKo ? '' : 'X'}</td><td style="text-align:center;font-weight:700;color:#dc2626;">${isKo ? 'X' : ''}</td></tr>`;
    };
    const isConcOk = (ex.conclusion || 'Conforme') === 'Conforme';
    return `
      <div class="fo02-paper" style="font-size:9.5px;">
        ${hdr}
        <table class="fo02-tbl"><tbody>
          <tr><td><strong>Date de contrôle :</strong> ${fmtFrDate(pm.dateDebut)}</td><td><strong>Heure de contrôle :</strong> ${escXml(pm.heureDebut)}</td></tr>
          <tr><td><strong>Contrôleur :</strong> ${escXml(pm.demandeur)}</td><td><strong>Utilisateur :</strong> ${escXml(eqList.join(', ') || pm.demandeur)}</td></tr>
          <tr><td><strong>Heure début :</strong> ${escXml(pm.heureDebut)}</td><td><strong>Heure fin :</strong> ${fmtFrDate(pm.dateFin)} (${escXml(pm.heureFin)})</td></tr>
          <tr><td><strong>Zone de travail :</strong> ${escXml(pm.lieu)}</td><td><strong>Service :</strong> ${escXml(pm.service)}</td></tr>
        </tbody></table>
        <table class="fo02-tbl" style="margin-top:4px;">
          <thead>
            <tr style="background:#d9e1f2;"><th style="width:65%;">Points à contrôler — Harnais de sécurité</th><th>Numéro : ${escXml(ex.numHarnais || '—')}</th><th>Oui</th><th>Non</th></tr>
            <tr style="background:#e2e8f0;"><th colspan="4" style="text-align:center;">Vérification visuelle des éléments de sécurité</th></tr>
          </thead>
          <tbody>
            ${hSec.map((lbl, i) => mkRow(lbl, ex.harnaisKo, 'H' + (i + 1))).join('')}
            <tr style="background:#e2e8f0;"><th colspan="4" style="text-align:center;">Vérification des éléments de confort</th></tr>
            ${hConf.map((lbl, i) => mkRow(lbl, ex.harnaisKo, 'H' + (i + 8))).join('')}
          </tbody>
        </table>
        <table class="fo02-tbl" style="margin-top:4px;">
          <thead><tr style="background:#d9e1f2;"><th style="width:65%;">Vérification visuelle des éléments de sécurité de la longe</th><th>Numéro : ${escXml(ex.numHarnais || '—')}</th><th>Oui</th><th>Non</th></tr></thead>
          <tbody>${lArr.map((lbl, i) => mkRow(lbl, ex.longeKo, 'L' + (i + 1))).join('')}</tbody>
        </table>
        <table class="fo02-tbl" style="margin-top:4px;">
          <thead><tr style="background:#d9e1f2;"><th style="width:65%;">Vérification visuelle des éléments de sécurité de l'absorbeur d'énergie</th><th>Numéro : ${escXml(ex.numHarnais || '—')}</th><th>Oui</th><th>Non</th></tr></thead>
          <tbody>${aArr.map((lbl, i) => mkRow(lbl, ex.absKo, 'A' + (i + 1))).join('')}</tbody>
        </table>
        <table class="fo02-tbl fo02-sign-bottom" style="margin-top:4px;">
          <thead><tr style="background:#d9e1f2;"><th>Conclusion</th><th>Conforme</th><th>Non conforme</th><th>Visa du contrôleur</th></tr></thead>
          <tbody>
            <tr><td><strong>Harnais de sécurité</strong></td><td style="text-align:center;font-weight:700;">${isConcOk ? 'X' : ''}</td><td style="text-align:center;font-weight:700;">${isConcOk ? '' : 'X'}</td><td rowspan="3" style="text-align:center;vertical-align:middle;">${escXml(pm.demandeur)}</td></tr>
            <tr><td><strong>Longe</strong></td><td style="text-align:center;font-weight:700;">${isConcOk ? 'X' : ''}</td><td style="text-align:center;font-weight:700;">${isConcOk ? '' : 'X'}</td></tr>
            <tr><td><strong>Absorbeur d'énergie</strong></td><td style="text-align:center;font-weight:700;">${isConcOk ? 'X' : ''}</td><td style="text-align:center;font-weight:700;">${isConcOk ? '' : 'X'}</td></tr>
          </tbody>
        </table>
      </div>`;
  }

const DP_ITEMS = [
    { key: 'engagement', short: 'Standard HSE', label: 'Engagement écrit au Standard HSE des sous-traitants' },
    { key: 'liste', short: 'Liste personnel', label: 'Liste du personnel intervenant' },
    { key: 'assurances', short: 'Assurances', label: "Attestations d'assurances" },
    { key: 'habilitations', short: 'Habilitations', label: 'Autorisations de conduite & Habilitations électriques (BT)' },
    { key: 'conformite', short: 'Conformité engins', label: 'Certificats de conformité / contrôle des engins & matériel' }
  ];
return{titreOrgane:t=>t?grand(lierOrgane(String(t).trim())):'',strictTxt,risqueDe,lignesTxt,avecLieu,decrireGroupe,enListe,texteOrgane,bind(d){db=d},liens(v){liensSurs=!!v},today(t){TODAY=t},settings(s){S=Object.assign(S,s)},bilan(o,dl){Object.assign(bilanState,o);_dl=dl;buildBilanPptx()},getAgentTechniqueForMachine,formatCanalTech,matchCritCat,isTechCanal,critItemMax,parsePipeRows,ecartMatchesChecklistItem,normPlainTxt,getFo21ActionSource,findLinkedEnqueteForEcart,normMach,getFo21ActionEtat,formatEcartTitle,cleanZoneLabel,findZoneForTournee,ZONES_TOURNEE,getEffectiveTourneeScores,fmtFrDate,buildZip,u16,u32,crc32,buildSheetXml,escXml,colName,normEmp,machinesMatchCross,PALAN_TO_MACHINES,findLinkedEcartsForEnquete,findLinkedEcartForEnquete,getFo21MajActionsForReport,inferGravite,inferActionNature,buildProHseActionFromCrit,IMACAB_SMART_STATES,IMACAB_SMART_CATS,PERMIS_SVG,PERMIS_META,CONSIGNATION_OPTS,CHIMIQUE_OPTS,FEU_OPTS,HAUTEUR_OPTS,ORGANES_ZONES,ORGANES_ZONES_HIST,zoneForRecord,buildWhatsAppEcartMessage,buildBilanPptx,getBilanMetrics,isGraveBonCriterion,PALANS_EMPLACEMENTS,PALANS_EQUIP,PALANS_CRITERIA,PALANS_NA,DP_ITEMS,STAGE_PRESETS,FO02_TYPE_PRESETS,getOrganesItemsForMachine,getOrganesItemsForZone,critItemLabel,matchSmartTemplates,SST_TEMPLATES,normSmartStr,resolveSmartVariant,SMART_VARIANT_DESCS,classifyNcTypologie,buildOfficialZoneChecklistHtml,buildPalansChecklistHtml,buildPalansDocxBlob,ZONES_ARCHIVE,PALAN_ELEMENT,palanSur,getChecklistPlanifObsForMachine,buildPpPaperHtml,__splitRiskPairs,__normalizePpRiskRows,buildPermisPaperHtml,renderPermisPictosBar,permisHasVal,buildTourneeZoneDocxBlob,b64ToUint8,makeInlinePngXml,buildPreuveAvantApresDocxBlob,makeDocxDrawingXml,dataUrlToUint8,formatPreuveCanalInfo,buildFlashSstDocxBlob,cleanFlashLieu,buildPpDocxBlob,renderBundleDocx,parsePeopleLines,buildPermisDocxBlob,buildOfficialDocxFromBody,buildFo04DocxBlob,buildFo21DocxBlob,buildFo02DocxBlob};
})();
