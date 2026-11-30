/*
 * dictionary-finance.js: banking, finance and accounting pack.
 *
 * For bank tellers and counter staff, bank advisers, accounting and payroll
 * staff, controllers and finance roles. English and German spellings.
 *
 * Same format as dictionary.js. Load this file AFTER dictionary.js and BEFORE
 * engine.js. Edit freely: one line is one skill.
 *
 * This pack was written from general knowledge of how these job posts are
 * worded. Someone who works in banking or accounting should read it once and
 * fix anything that sounds odd. Regulations change, so treat the regulation
 * names as search words, not as legal advice.
 */
(function (root) {
  'use strict';

  var BANK = 'Banking & finance';
  var SALES = 'Sales & growth';

  function e(id, label, cat, aliases, de) {
    return { id: id, label: label, de: de || null, cat: cat, aliases: aliases };
  }

  var pack = [
    // ---- Counter & cash --------------------------------------------------------------
    e('teller', 'Counter service & cash handling', BANK, ['Bank teller', 'Schalterdienst', 'Kassendienst', 'Cashier', 'Cash handling', 'Bargeldverkehr', 'Bargeldgeschäft', 'Bargeld', 'Kassenführung', 'Kassenabschluss', 'Kassenabrechnung', 'Counter service', 'Counter transactions', 'Kundenschalter', 'Schalterbereich', 'Schaltergeschäft', 'Cash register', 'Kassensystem', '=POS', 'POS-System', 'Kassenbuch', 'Tagesabschluss', 'End-of-day balancing', 'Cash counting', 'Kassensturz', 'Kassenverwaltung', 'Kasse'], 'Schalterdienst und Kassenführung'),
    e('payments', 'Payment transactions', BANK, ['Payment transactions', 'Zahlungsverkehr', 'Payments', 'Zahlungsabwicklung', 'SEPA', '=SWIFT', 'Überweisungen', 'Überweisung', 'Money transfers', 'Lastschrift', 'Lastschriften', 'Direct debit', 'Standing orders', 'Daueraufträge', 'Dauerauftrag', 'Wire transfers', 'Auslandszahlungsverkehr', 'International payments', 'Zahlungsverkehrsabwicklung', 'Kartenzahlung', 'Card payments'], 'Zahlungsverkehr'),
    e('accounts', 'Accounts & savings products', BANK, ['Account opening', 'Kontoeröffnung', 'Kontoführung', 'Account administration', 'Account maintenance', 'Kontenführung', 'Girokonto', 'Current account', 'Checking account', 'Savings account', 'Savings accounts', 'Sparkonto', 'Sparprodukte', 'Savings products', 'Depotführung'], 'Kontoführung'),
    e('lending', 'Lending & loans', BANK, ['Loans', 'Lending', 'Kreditgeschäft', 'Kredite', 'Kredit', 'Consumer loans', 'Ratenkredit', 'Ratenkredite', 'Credit cards', 'Kreditkarten', 'Mortgage', 'Mortgages', 'Baufinanzierung', 'Immobilienfinanzierung', 'Hypothek', 'Overdraft', 'Dispokredit', 'Creditworthiness', 'Bonitätsprüfung', 'Bonität', 'Credit assessment', 'Kreditprüfung', 'Kreditentscheidung', 'Credit decision', 'Collateral', 'Sicherheiten', 'Kreditantrag', 'Loan application'], 'Kreditgeschäft'),
    e('investments', 'Investment & pension products', BANK, ['Investment products', 'Anlageprodukte', 'Geldanlage', 'Vorsorge', 'Absicherung', 'Finanzdienstleistungen', 'Financial services', 'Wertpapiere', 'Securities', 'Fonds', 'Investment funds', 'Anlageberatung', 'Investment advice', 'Vermögensberatung', 'Wealth management', 'Vermögensverwaltung', 'Portfolio management', 'Altersvorsorge', 'Retirement planning', 'Pension planning', 'Versicherungen', 'Insurance', 'Bausparen', 'Anlagestrategie', 'Asset management', 'ETFs', 'ETF', 'Aktien', 'Stocks', 'Bonds', 'Anleihen'], 'Anlageprodukte und Altersvorsorge'),
    e('sales', 'Sales & cross-selling', SALES, ['Cross-selling', 'Upselling', 'Up-selling', 'Customer acquisition', 'Kundenakquise', 'Neukundengewinnung', 'Lead generation', 'Sales', 'Vertrieb', 'Sales skills', 'Vertriebsorientierung', 'Verkaufsgespräche', 'Beratungsgespräche', 'Privatkundenberatung', 'Privatkundenvertrieb', 'Firmenkundenberatung', 'Firmenkundenbetreuung', 'Private clients', 'Retail banking', 'Needs analysis', 'Bedarfsanalyse', 'Product advice', 'Produktberatung', 'Sales targets', 'Vertriebsziele', 'Verkaufsziele'], 'Vertrieb und Cross-Selling'),

    // ---- Compliance, regulation & systems -----------------------------------------------
    e('aml-kyc', 'KYC / anti-money laundering', BANK, ['KYC', 'Know your customer', 'AML', 'Anti-money laundering', 'Geldwäscheprävention', 'Geldwäschegesetz', 'GwG', 'Compliance management', 'Compliance-Management', 'Regulatory compliance', 'Identity verification', 'Legitimationsprüfung', 'Identitätsprüfung', 'Sanctions screening', 'Sanktionsprüfung', 'Sanktionslisten', 'Fraud prevention', 'Betrugsprävention', 'Fraud detection', 'Betrugserkennung', 'FATCA', 'Transaktionsüberwachung', 'Transaction monitoring'], 'Geldwäscheprävention (KYC / AML)'),
    e('bank-regulation', 'Banking regulation', BANK, ['MiFID', 'MiFID II', 'BaFin', 'MaRisk', 'Basel III', 'KWG', 'Bankenaufsicht', 'Banking supervision', 'Regulatory reporting', 'Regulatorik', 'Regulatory requirements', 'Regulatorische Anforderungen', 'Wertpapierhandelsgesetz', 'WpHG', 'Einlagensicherung', 'Deposit protection', 'IFRS 9', 'Solvency II', 'Solvabilität', 'Liquiditätsmanagement', 'Treasury', 'Risk controlling', 'Risikocontrolling'], 'Bankenregulierung'),
    e('banking-systems', 'Banking systems', BANK, ['Core banking', 'Kernbankensystem', 'Kernbanksystem', 'Temenos', 'Finacle', 'Avaloq', 'Bloomberg', 'Reuters', 'Online banking', 'Onlinebanking', 'Mobile banking', 'Banking software', 'Bankensoftware', 'OSPlus', 'agree21'], 'Banksysteme'),

    // ---- Accounting, payroll & controlling ------------------------------------------------
    e('accounting', 'Accounting & bookkeeping', BANK, ['Accounting', 'Buchhaltung', 'Bookkeeping', 'Buchführung', 'Financial accounting', 'Finanzbuchhaltung', 'Bilanzierung', 'Balance sheet', 'Bilanz', 'HGB', 'IFRS', 'US GAAP', 'GAAP', 'Jahresabschluss', 'Annual financial statements', 'Year-end closing', 'Month-end closing', 'Monatsabschluss', 'Quartalsabschluss', 'Closing process', 'Abschlusserstellung', 'Kontenabstimmung', 'Reconciliation', 'Account reconciliation', 'Kontenpflege', 'Hauptbuch', 'General ledger', 'Anlagenbuchhaltung', 'Fixed asset accounting'], 'Buchhaltung'),
    e('ap-ar', 'Accounts payable & receivable', BANK, ['Accounts payable', 'Kreditorenbuchhaltung', 'Kreditoren', 'Accounts receivable', 'Debitorenbuchhaltung', 'Debitoren', 'Rechnungsprüfung', 'Invoice processing', 'Rechnungsbearbeitung', 'Rechnungsstellung', 'Invoicing', 'Fakturierung', 'Dunning', 'Mahnwesen', 'Forderungsmanagement', 'Receivables management', 'Zahlungsläufe', 'Payment runs', 'Rechnungseingang', 'Eingangsrechnungen', 'Ausgangsrechnungen', 'Billing', 'Credit control'], 'Kreditoren- und Debitorenbuchhaltung'),
    e('accounting-software', 'Accounting software', BANK, ['DATEV', 'Lexware', '=Sage', 'Lexoffice', 'SAP FI', 'Addison', 'Xero', 'QuickBooks'], 'Buchhaltungssoftware (DATEV)'),
    e('payroll-tax', 'Payroll & tax', BANK, ['Payroll', 'Lohnbuchhaltung', 'Lohnabrechnung', 'Entgeltabrechnung', 'Gehaltsabrechnung', 'Lohn- und Gehaltsabrechnung', 'Steuern', 'Tax', 'Umsatzsteuer', 'VAT', 'Value added tax', 'Tax returns', 'Steuererklärung', 'Steuerrecht', 'Tax law', 'Sozialversicherung', 'Social security', 'Lohnsteuer', 'Umsatzsteuervoranmeldung', 'USt-Voranmeldung', 'Steuerberatung', 'Tax advice', 'Tax compliance'], 'Lohnabrechnung und Steuern'),
    e('controlling', 'Controlling & financial planning', BANK, ['Controlling', 'Controller', 'Financial controlling', 'Kostenrechnung', 'Cost accounting', 'Cost center accounting', 'Kostenstellenrechnung', 'Financial reporting', 'Finanzberichte', 'Management reporting', 'Variance analysis', 'Abweichungsanalyse', 'Plan-Ist-Vergleich', 'Budget vs actual', 'Liquiditätsplanung', 'Cash flow planning', 'Cashflow', 'Financial planning', 'Finanzplanung', 'FP&A', 'Business case', 'Wirtschaftlichkeitsrechnung', 'Investitionsrechnung', 'Financial modelling', 'Financial modeling', 'Finanzmodellierung', 'Unternehmensbewertung', 'Valuation'], 'Controlling'),
    e('audit', 'Audit & internal controls', BANK, ['Internal audit', 'Interne Revision', 'IKS', 'Internes Kontrollsystem', 'External audit', 'Wirtschaftsprüfung', 'Jahresabschlussprüfung', 'SOX'], 'Revision und Kontrollsystem')
  ];

  root.ResumeFitDictionary = (root.ResumeFitDictionary || []).concat(pack);
})(typeof globalThis !== 'undefined' ? globalThis : this);
