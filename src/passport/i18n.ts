/** Labels for the public passport pages. Values the user typed are never translated.
 *  shortcut: translations written with the tool, not by a certified translator; have them checked before publishing. */
export type Lang = "en" | "de" | "fr";
export const LANGS: Record<Lang, string> = { en: "English", de: "Deutsch", fr: "Français" };

type Words = { title: string; intro: string; json: string; starter: string; yes: string; no: string };
export const WORDS: Record<Lang, Words> = {
  en: { title: "Battery passport", intro: "Public battery-model information.", json: "Machine-readable version (JSON)", starter: "Starter page.", yes: "Yes", no: "No" },
  de: { title: "Batteriepass", intro: "Öffentliche Informationen zum Batteriemodell.", json: "Maschinenlesbare Fassung (JSON)", starter: "Vorläufige Seite.", yes: "Ja", no: "Nein" },
  fr: { title: "Passeport batterie", intro: "Informations publiques sur le modèle de batterie.", json: "Version lisible par machine (JSON)", starter: "Page provisoire.", yes: "Oui", no: "Non" },
};

export const GROUP_NAMES: Record<Exclude<Lang, "en">, Record<string, string>> = {
  de: { Identity: "Identität", Battery: "Batterie", Performance: "Leistung", "Marking and documents": "Kennzeichnung und Dokumente" },
  fr: { Identity: "Identité", Battery: "Batterie", Performance: "Performances", "Marking and documents": "Marquage et documents" },
};

export const CATEGORY_NAMES: Record<Exclude<Lang, "en">, Record<string, string>> = {
  de: { EV: "Elektrofahrzeugbatterie", LMT: "Batterie für leichte Verkehrsmittel (LV-Batterie)", INDUSTRIAL: "Industriebatterie über 2 kWh" },
  fr: { EV: "Batterie de véhicule électrique", LMT: "Batterie de moyen de transport léger", INDUSTRIAL: "Batterie industrielle de plus de 2 kWh" },
};

/** Field key: [German, French]. */
export const FIELD_NAMES: Record<string, [string, string]> = {
  registrant: ["Verantwortlicher Wirtschaftsakteur", "Opérateur économique responsable"],
  manufacturer_name: ["Name, Handelsname oder Marke des Herstellers", "Nom, raison sociale ou marque du fabricant"],
  manufacturer_address: ["Postanschrift des Herstellers", "Adresse postale du fabricant"],
  manufacturer_web: ["Website des Herstellers", "Site web du fabricant"],
  manufacturer_email: ["E-Mail des Herstellers", "Courriel du fabricant"],
  category: ["Batteriekategorie", "Catégorie de batterie"],
  model_id: ["Kennung des Batteriemodells", "Identifiant du modèle de batterie"],
  batch_or_serial: ["Chargen-, Serien- oder Produktnummer", "Numéro de lot, de série ou de produit"],
  manufacture_place: ["Herstellungsort", "Lieu de fabrication"],
  manufacture_date: ["Herstellungsdatum", "Date de fabrication"],
  weight_kg: ["Gewicht", "Poids"],
  capacity_ah: ["Kapazität", "Capacité"],
  chemistry: ["Batteriechemie", "Composition chimique"],
  hazardous_substances: ["Gefährliche Stoffe (außer Quecksilber, Cadmium, Blei)", "Substances dangereuses (hors mercure, cadmium, plomb)"],
  extinguishing_agent: ["Geeignetes Löschmittel", "Agent d'extinction utilisable"],
  critical_raw_materials: ["Kritische Rohstoffe über 0,1 % Massenanteil", "Matières premières critiques au-delà de 0,1 % en masse"],
  renewable_share_pct: ["Anteil erneuerbarer Bestandteile", "Part de contenu renouvelable"],
  voltage_min_v: ["Minimale Spannung", "Tension minimale"],
  voltage_nom_v: ["Nennspannung", "Tension nominale"],
  voltage_max_v: ["Maximale Spannung", "Tension maximale"],
  power_original_w: ["Ursprüngliche Leistungsfähigkeit", "Puissance d'origine"],
  power_limit_w: ["Leistungsgrenze", "Limite de puissance"],
  lifetime_cycles: ["Erwartete Lebensdauer in Zyklen", "Durée de vie prévue en cycles"],
  lifetime_reference_test: ["Referenzprüfung für die Zyklenlebensdauer", "Essai de référence pour la durée de vie en cycles"],
  capacity_threshold_pct: ["Kapazitätsschwelle für die Erschöpfung", "Seuil de capacité d'épuisement"],
  storage_temp_min_c: ["Temperaturbereich außer Betrieb, Minimum", "Plage de température hors utilisation, minimum"],
  storage_temp_max_c: ["Temperaturbereich außer Betrieb, Maximum", "Plage de température hors utilisation, maximum"],
  warranty_months: ["Handelsgarantie für die kalendarische Lebensdauer", "Garantie commerciale de durée de vie calendaire"],
  rte_initial_pct: ["Anfänglicher Energie-Wirkungsgrad (Lade-/Entladezyklus)", "Rendement énergétique aller-retour initial"],
  rte_50_pct: ["Wirkungsgrad bei 50 % der Zyklenlebensdauer", "Rendement à 50 % de la durée de vie en cycles"],
  internal_resistance_ohm: ["Innenwiderstand von Zelle oder Pack", "Résistance interne de la cellule ou du pack"],
  charge_crate: ["Lade-C-Rate der Zyklenprüfung", "Taux C de charge de l'essai de cycles"],
  discharge_crate: ["Entlade-C-Rate der Zyklenprüfung", "Taux C de décharge de l'essai de cycles"],
  marking_art13_4: ["Kennzeichnung nach Artikel 13 Absatz 4", "Marquage selon l'article 13, paragraphe 4"],
  marking_art13_5: ["Kennzeichnung nach Artikel 13 Absatz 5 (Cd- oder Pb-Zeichen)", "Marquage selon l'article 13, paragraphe 5 (symbole Cd ou Pb)"],
  declaration_url: ["EU-Konformitätserklärung (Link)", "Déclaration UE de conformité (lien)"],
  waste_info: ["Informationen zur Abfallvermeidung und -bewirtschaftung", "Informations sur la prévention et la gestion des déchets"],
};
