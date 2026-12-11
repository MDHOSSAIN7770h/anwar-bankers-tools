// ============================================================================
// ANWAR AI — BANK AI AGENT
// Complete Latest UCP 600 (ICC Publication No. 600 — All 39 Articles),
// eUCP Version 2.1 (All 14 Articles), Bangladesh Bank / BFIU e-KYC Guidelines
// (Point-by-Point), and Central Payment Unit (CPU) / ICT CPU Banking Reference
// ============================================================================

export interface UcpArticle {
  number: string;
  title: string;
  titleBn: string;
  category:
    | 'General & Definitions'
    | 'Obligations & Amendments'
    | 'Examination & Discrepancies'
    | 'Commercial & Transport Docs'
    | 'Insurance, Tolerances & Claims'
    | 'Disclaimers & Transfer';
  points: string[];
}

export interface EkycPointGroup {
  id: string;
  number: number;
  title: string;
  titleBn: string;
  tag: string;
  points: string[];
}

export const UCP_600_ARTICLES: UcpArticle[] = [
  {
    number: 'Article 1',
    title: 'Application of UCP',
    titleBn: 'ইউসিপি ৬০০-এর প্রয়োগ',
    category: 'General & Definitions',
    points: [
      'UCP 600 rules apply to any documentary credit (including standby L/Cs to the extent applicable) when the text of the credit expressly indicates it is subject to these rules.',
      'Binding on all parties unless expressly modified or excluded by the credit.',
    ],
  },
  {
    number: 'Article 2',
    title: 'Definitions',
    titleBn: 'সংজ্ঞাসমূহ',
    category: 'General & Definitions',
    points: [
      'Defines core L/C terms: Advising Bank, Applicant, Banking Day, Beneficiary, Complying Presentation, Confirmation, Confirming Bank, Credit, Honour, Issuing Bank, Negotiation, Nominated Bank, Presentation, and Presenter.',
      '"Honour" means: (a) pay at sight, (b) incur a deferred payment undertaking and pay at maturity, or (c) accept a bill of exchange (draft) and pay at maturity.',
      '"Negotiation" means the purchase by the nominated bank of drafts and/or documents under a complying presentation by advancing or agreeing to advance funds on or before the banking day reimbursement is due.',
    ],
  },
  {
    number: 'Article 3',
    title: 'Interpretations',
    titleBn: 'ব্যাখ্যাসমূহ',
    category: 'General & Definitions',
    points: [
      'A credit is irrevocable even if there is no indication to that effect (eliminates revocable credits).',
      'Branches of a bank in different countries are considered separate banks.',
      'Date expressions: "on or about" = ±5 calendar days; "to/until/till/from/between" include the date(s) mentioned; "before/after" exclude the date mentioned.',
      'Periods of month: "first half" = 1st–15th; "second half" = 16th–last day; "beginning" = 1st–10th; "middle" = 11th–20th; "end" = 21st–last day.',
      'Terms like "first class", "well known", "qualified", "official" allow any issuer except the beneficiary.',
    ],
  },
  {
    number: 'Article 4',
    title: 'Credits v. Contracts',
    titleBn: 'এল/সি বনাম বিক্রয় চুক্তি',
    category: 'General & Definitions',
    points: [
      'A credit is a separate transaction from the underlying sales or other contract, even if any reference to that contract is included in the credit.',
      'Banks are in no way concerned with or bound by such contracts; issuing banks should discourage attaching underlying contracts as an integral part of the credit.',
    ],
  },
  {
    number: 'Article 5',
    title: 'Documents v. Goods, Services or Performance',
    titleBn: 'ডকুমেন্ট বনাম পণ্য বা সেবা',
    category: 'General & Definitions',
    points: [
      'Banks deal with documents and NOT with goods, services, or performance to which the documents may relate.',
    ],
  },
  {
    number: 'Article 6',
    title: 'Availability, Expiry Date and Place for Presentation',
    titleBn: 'প্রাপ্যতা, মেয়াদোত্তীর্ণের তারিখ ও উপস্থাপনের স্থান',
    category: 'Obligations & Amendments',
    points: [
      'A credit must state the bank with which it is available (or available with any bank) and whether available by sight payment, deferred payment, acceptance, or negotiation.',
      'A credit must NOT be issued available by a draft drawn on the applicant.',
      'Must state an expiry date; the place of the bank with which the credit is available is the place for presentation (plus the issuing bank is always a valid place for presentation).',
    ],
  },
  {
    number: 'Article 7',
    title: 'Issuing Bank Undertaking',
    titleBn: 'ইস্যুয়িং ব্যাংকের অঙ্গীকার',
    category: 'Obligations & Amendments',
    points: [
      'Issuing bank is irrevocably bound to honour as of the time it issues the credit, provided stipulated documents are presented and constitute a complying presentation.',
      'Undertakes to reimburse a nominated bank that has honoured or negotiated a complying presentation and forwarded the documents, whether or not the nominated bank prepaid or purchased before maturity.',
    ],
  },
  {
    number: 'Article 8',
    title: 'Confirming Bank Undertaking',
    titleBn: 'কনফার্মিং ব্যাংকের অঙ্গীকার',
    category: 'Obligations & Amendments',
    points: [
      'Confirming bank is irrevocably bound to honour or negotiate (without recourse) from the time it adds its confirmation to the credit.',
      'Also undertakes to reimburse another nominated bank that has honoured or negotiated a complying presentation.',
      'If authorized/requested to confirm but not prepared to do so, it must inform the issuing bank without delay and may advise the credit without confirmation.',
    ],
  },
  {
    number: 'Article 9',
    title: 'Advising of Credits and Amendments',
    titleBn: 'এল/সি ও সংশোধনী অ্যাডভাইজিং',
    category: 'Obligations & Amendments',
    points: [
      'Advising bank advises a credit or amendment without any undertaking to honour or negotiate.',
      'By advising, it signifies it has satisfied itself as to the apparent authenticity of the credit/amendment and that the advice accurately reflects the terms received.',
      'A bank that advises a credit should generally be used to advise any amendments.',
    ],
  },
  {
    number: 'Article 10',
    title: 'Amendments',
    titleBn: 'এল/সি সংশোধনী',
    category: 'Obligations & Amendments',
    points: [
      'Except as provided in Article 38, a credit can neither be amended nor cancelled without the agreement of the issuing bank, the confirming bank (if any), and the beneficiary.',
      'Partial acceptance of an amendment is NOT allowed and is deemed notification of rejection.',
      'A provision that an amendment becomes effective unless rejected within a certain time shall be disregarded.',
      'Beneficiary may communicate acceptance via notice OR by making a presentation that complies with the amended credit.',
    ],
  },
  {
    number: 'Article 11',
    title: 'Teletransmitted and Pre-Advised Credits and Amendments',
    titleBn: 'টেলিট্রান্সমিটেড ও প্রি-অ্যাডভাইসড এল/সি',
    category: 'Obligations & Amendments',
    points: [
      'An authenticated teletransmission (e.g., SWIFT MT700/MT707) is deemed the operative credit/amendment unless it states "full details to follow" (mail confirmation has no effect).',
      'A preliminary advice (pre-advice) may only be sent if the issuing bank is prepared to issue the operative credit without delay on terms not inconsistent with the pre-advice.',
    ],
  },
  {
    number: 'Article 12',
    title: 'Nomination',
    titleBn: 'নমিনেশন (মনোনীত ব্যাংক)',
    category: 'Obligations & Amendments',
    points: [
      'Unless a nominated bank is the confirming bank, nomination does NOT impose any obligation on it to honour or negotiate unless expressly agreed and communicated to the beneficiary.',
      'By nominating a bank to accept a draft or incur a deferred payment undertaking, the issuing bank expressly authorizes that bank to prepay or purchase the accepted draft/undertaking.',
      'Receipt, examination, and forwarding of documents by a non-confirming nominated bank does NOT make it liable to honour or negotiate.',
    ],
  },
  {
    number: 'Article 13',
    title: 'Bank-to-Bank Reimbursement Arrangements',
    titleBn: 'ব্যাংক-টু-ব্যাংক রিইম্বার্সমেন্ট ব্যবস্থা',
    category: 'Obligations & Amendments',
    points: [
      'If reimbursement is to be obtained from a reimbursing bank, the credit must state whether reimbursement is subject to ICC URR (Uniform Rules for Bank-to-Bank Reimbursements, URR 725).',
      'Issuing bank remains liable to reimburse the claiming bank if the reimbursing bank fails to pay on first demand.',
      'Reimbursing bank charges are for the account of the issuing bank unless stated otherwise in the credit.',
    ],
  },
  {
    number: 'Article 14',
    title: 'Standard for Examination of Documents',
    titleBn: 'ডকুমেন্ট যাচাইয়ের মানদণ্ড',
    category: 'Examination & Discrepancies',
    points: [
      'Banks examine documents on their face alone to determine whether they appear to constitute a complying presentation.',
      'Maximum of FIVE (5) banking days following the day of presentation to determine compliance (not shortened by expiry date or last day for presentation).',
      'Transport documents must be presented within 21 calendar days after date of shipment (and never later than expiry date).',
      'Data in a document need NOT be identical, but must NOT conflict with data in that document, any other stipulated document, or the credit.',
      'In documents other than the commercial invoice, goods description may be in general terms not conflicting with the credit.',
      'Non-documentary conditions (conditions without stating a required document) are disregarded.',
      'Documents may be dated prior to the issuance date of the credit, but NOT later than the date of presentation.',
      'Applicant/beneficiary addresses need not match exactly as long as they are in the same country (except consignee/notify party in transport docs must match credit).',
    ],
  },
  {
    number: 'Article 15',
    title: 'Complying Presentation',
    titleBn: 'কমপ্লায়িং প্রেজেন্টেশন (সঠিক ডকুমেন্ট উপস্থাপন)',
    category: 'Examination & Discrepancies',
    points: [
      'When an issuing bank determines a presentation is complying, it MUST honour.',
      'When a confirming bank determines a presentation is complying, it MUST honour or negotiate and forward documents to the issuing bank.',
      'When a nominated bank determines a presentation is complying and honours/negotiates, it must forward documents to the confirming or issuing bank.',
    ],
  },
  {
    number: 'Article 16',
    title: 'Discrepant Documents, Waiver and Notice',
    titleBn: 'ডিসক্রিপেন্ট ডকুমেন্ট, ওয়েভার ও প্রত্যাখ্যান নোটিশ',
    category: 'Examination & Discrepancies',
    points: [
      'If a presentation does not comply, the bank may refuse to honour/negotiate; issuing bank may in its sole judgment approach the applicant for a waiver (does NOT extend the 5-banking-day period).',
      'Refusal requires a SINGLE notice given no later than the close of the 5th banking day following the day of presentation.',
      'The refusal notice MUST state: (i) the bank is refusing to honour/negotiate, (ii) each discrepancy in respect of which it refuses, AND (iii) document disposal status (holding pending instructions, holding until applicant waiver/further instructions, returning, or acting per prior instructions).',
      'Failure to follow Article 16 strictly precludes the issuing/confirming bank from claiming the documents do not comply.',
    ],
  },
  {
    number: 'Article 17',
    title: 'Original Documents and Copies',
    titleBn: 'মূল ডকুমেন্ট ও কপিসমূহ',
    category: 'Examination & Discrepancies',
    points: [
      'At least ONE original of each stipulated document must be presented.',
      'A bank treats as original any document bearing an apparently original signature, mark, stamp, or label of the issuer (unless it indicates it is not original), or written/typed/perforated/stamped by hand, or on original stationery, or stating it is original.',
      'Terms like "in duplicate", "in two fold", "in two copies" are satisfied by presenting at least one original and the remaining number in copies.',
    ],
  },
  {
    number: 'Article 18',
    title: 'Commercial Invoice',
    titleBn: 'কমার্শিয়াল ইনভয়েস',
    category: 'Commercial & Transport Docs',
    points: [
      'Must appear to have been issued by the beneficiary (except under Article 38 transferable credits) and made out in the name of the applicant.',
      'Must be made out in the SAME currency as the credit and need NOT be signed.',
      'Description of goods, services, or performance must CORRESPOND with that appearing in the credit.',
      'A nominated/confirming/issuing bank may accept an invoice issued for an amount in excess of the credit provided it has not honoured/negotiated for an amount exceeding the credit.',
    ],
  },
  {
    number: 'Article 19',
    title: 'Transport Document Covering at Least Two Different Modes of Transport',
    titleBn: 'মাল্টিমোডাল ট্রান্সপোর্ট ডকুমেন্ট',
    category: 'Commercial & Transport Docs',
    points: [
      'Must indicate name of carrier and be signed by the carrier, master, or named agent for/on behalf of carrier/master.',
      'Must indicate goods have been dispatched, taken in charge, or shipped on board at the place stated in the credit, with date of issuance (or dated on-board notation).',
      'Must be the sole original or full set of originals if issued in more than one original, and contain or refer to terms and conditions of carriage.',
      'Transhipment is permitted even if prohibited by the credit, provided the entire carriage is covered by one and the same transport document.',
    ],
  },
  {
    number: 'Article 20',
    title: 'Bill of Lading (Port-to-Port Marine B/L)',
    titleBn: 'বিল অব লেডিং (সামুদ্রিক)',
    category: 'Commercial & Transport Docs',
    points: [
      'Must indicate name of carrier and be signed by carrier, master, or named agent of carrier/master.',
      'Must indicate goods have been shipped on board a named vessel at the port of loading stated in the credit (via pre-printed wording OR dated on-board notation).',
      'Must indicate port of loading and port of discharge stated in the credit, and be the sole original or full set of originals.',
      'Must contain no indication that it is subject to a charter party.',
      'Transhipment is permitted if goods are shipped in containers, trailers, or LASH barges evidenced by the B/L (even if credit prohibits transhipment).',
    ],
  },
  {
    number: 'Article 21',
    title: 'Non-Negotiable Sea Waybill',
    titleBn: 'নন-নেগোশিয়েবল সি ওয়েবিল',
    category: 'Commercial & Transport Docs',
    points: [
      'Follows requirements parallel to Article 20 (carrier name, signature, shipped on board named vessel, port of loading/discharge, sole/full set of originals, no charter party indication).',
      'Non-negotiable document of carriage (consignee receives goods on proof of identity without surrendering original B/L).',
    ],
  },
  {
    number: 'Article 22',
    title: 'Charter Party Bill of Lading',
    titleBn: 'চার্টার পার্টি বিল অব লেডিং',
    category: 'Commercial & Transport Docs',
    points: [
      'Accepted ONLY if specifically required or permitted by the credit.',
      'May be signed by the master, owner, charterer, or a named agent on behalf of master, owner, or charterer (must state capacity).',
      'Port of discharge may be shown as a range of ports or geographical area as stated in the credit; banks will NOT examine charter party contracts even if presented.',
    ],
  },
  {
    number: 'Article 23',
    title: 'Air Transport Document (AWB)',
    titleBn: 'এয়ার ট্রান্সপোর্ট ডকুমেন্ট (এয়ার ওয়েবিল)',
    category: 'Commercial & Transport Docs',
    points: [
      'Must indicate name of carrier and be signed by the carrier or a named agent for/on behalf of the carrier.',
      'Must indicate goods have been accepted for carriage, airport of departure and destination, and be the original for consignor/shipper (even if credit asks for a full set).',
      'Date of issuance is deemed date of shipment UNLESS the air transport document contains a specific notation of actual flight date.',
      'Transhipment is permitted even if prohibited by the credit, provided entire carriage is covered by one AWB.',
    ],
  },
  {
    number: 'Article 24',
    title: 'Road, Rail or Inland Waterway Transport Documents',
    titleBn: 'সড়ক, রেল বা অভ্যন্তরীণ নৌ-পরিবহন ডকুমেন্ট',
    category: 'Commercial & Transport Docs',
    points: [
      'Must indicate name of carrier and be signed by carrier or named agent, or indicate receipt of goods by signature/stamp/notation of carrier or agent.',
      'For rail transport, a document marked "duplicate" is accepted as an original; absence of number of originals means the presented number constitutes a full set.',
      'Must indicate date of shipment/receipt and place of shipment and destination stated in the credit.',
    ],
  },
  {
    number: 'Article 25',
    title: 'Courier Receipt, Post Receipt or Certificate of Posting',
    titleBn: 'কুরিয়ার রসিদ, পোস্ট রসিদ বা পোস্টিং সার্টিফিকেট',
    category: 'Commercial & Transport Docs',
    points: [
      'Courier receipt must indicate name of courier service, be stamped/signed at place of shipment, and show date of pick-up or receipt.',
      'Requirement that courier charges are paid/prepaid is satisfied by a statement that charges are for an account other than consignee.',
      'Post receipt or certificate of posting must be stamped or signed and dated at the place from which goods are to be shipped.',
    ],
  },
  {
    number: 'Article 26',
    title: '"On Deck", "Shipper\'s Load and Count", "Said by Shipper to Contain" & Additional Charges',
    titleBn: 'অন ডেক, শিপার্স লোড অ্যান্ড কাউন্ট ও অতিরিক্ত চার্জ',
    category: 'Commercial & Transport Docs',
    points: [
      'A transport document must NOT indicate goods are or will be loaded on deck (however, a clause saying goods MAY be loaded on deck is acceptable).',
      'Clauses such as "shipper\'s load and count" or "said by shipper to contain" are acceptable.',
      'Transport documents may bear reference (by stamp or otherwise) to charges additional to freight.',
    ],
  },
  {
    number: 'Article 27',
    title: 'Clean Transport Document',
    titleBn: 'ক্লিন ট্রান্সপোর্ট ডকুমেন্ট',
    category: 'Commercial & Transport Docs',
    points: [
      'Banks only accept a clean transport document — one bearing NO clause or notation expressly declaring a defective condition of the goods or their packaging.',
      'The word "clean" does NOT need to appear on a transport document even if the credit requires "clean on board".',
    ],
  },
  {
    number: 'Article 28',
    title: 'Insurance Document and Coverage',
    titleBn: 'বীমা ডকুমেন্ট ও কভারেজ',
    category: 'Insurance, Tolerances & Claims',
    points: [
      'Must appear to be issued and signed by an insurance company, underwriter, or their agent/proxy; cover notes are NOT accepted.',
      'All originals must be presented if more than one original was issued; an insurance policy is acceptable in lieu of a certificate/declaration.',
      'Date of insurance document must be NO LATER than the date of shipment (unless it shows cover is effective from a date not later than shipment date).',
      'Minimum coverage: at least 110% of the CIF or CIP value of the goods (in the same currency as the credit).',
      'Must cover risks at least between the place of taking in charge/shipment and the place of discharge/final destination; franchise or excess clauses are acceptable.',
    ],
  },
  {
    number: 'Article 29',
    title: 'Extension of Expiry Date or Last Day for Presentation',
    titleBn: 'মেয়াদ বা উপস্থাপনের শেষ তারিখ বৃদ্ধি',
    category: 'Insurance, Tolerances & Claims',
    points: [
      'If expiry date or last day for presentation falls on a day the bank is closed (for reasons OTHER than Force Majeure Art. 36), it is extended to the FIRST following banking day.',
      'The latest date for shipment is NEVER extended by this article.',
      'Nominated bank must provide a statement on its covering schedule that presentation was made within the extended time limit.',
    ],
  },
  {
    number: 'Article 30',
    title: 'Tolerance in Credit Amount, Quantity and Unit Prices',
    titleBn: 'এল/সি মূল্য, পরিমাণ ও একক মূল্যে সহনশীলতা (টলারেন্স)',
    category: 'Insurance, Tolerances & Claims',
    points: [
      '"About" or "approximately" with credit amount, quantity, or unit price allows a tolerance of ±10% (+10% / -10%).',
      'A ±5% tolerance in quantity is allowed (provided credit does NOT state quantity in packing units or individual items AND total drawings do not exceed credit amount).',
      'Even when partial shipments are prohibited, a -5% tolerance in drawing amount is allowed if full quantity is shipped and unit price is not reduced.',
    ],
  },
  {
    number: 'Article 31',
    title: 'Partial Drawings or Shipments',
    titleBn: 'আংশিক ড্রয়িং বা শিপমেন্ট',
    category: 'Insurance, Tolerances & Claims',
    points: [
      'Partial drawings or shipments are ALLOWED unless expressly prohibited by the credit.',
      'Multiple transport documents showing shipment on the SAME means of conveyance for the SAME journey to the SAME destination are NOT regarded as partial shipment (even with different dates/ports of loading).',
      'Shipment on more than one means of conveyance IS a partial shipment even if they leave on the same day for the same destination.',
    ],
  },
  {
    number: 'Article 32',
    title: 'Instalment Drawings or Shipments',
    titleBn: 'কিস্তিতে ড্রয়িং বা শিপমেন্ট',
    category: 'Insurance, Tolerances & Claims',
    points: [
      'If a drawing or shipment by instalments within given periods is stipulated and ANY instalment is not drawn or shipped within its allowed period, the credit ceases to be available for that AND ANY SUBSEQUENT instalment.',
    ],
  },
  {
    number: 'Article 33',
    title: 'Hours of Presentation',
    titleBn: 'ডকুমেন্ট উপস্থাপনের সময়সীমা',
    category: 'Insurance, Tolerances & Claims',
    points: [
      'A bank has no obligation to accept a presentation outside of its banking hours.',
    ],
  },
  {
    number: 'Article 34',
    title: 'Disclaimer on Effectiveness of Documents',
    titleBn: 'ডকুমেন্টের কার্যকারিতা বিষয়ে দায়মুক্তি',
    category: 'Disclaimers & Transfer',
    points: [
      'Banks assume no liability or responsibility for the form, sufficiency, accuracy, genuineness, falsification, or legal effect of any document, nor for the quality, quantity, weight, condition, delivery, or value of goods/services.',
    ],
  },
  {
    number: 'Article 35',
    title: 'Disclaimer on Transmission and Translation',
    titleBn: 'বার্তা প্রেরণ ও অনুবাদ বিষয়ে দায়মুক্তি',
    category: 'Disclaimers & Transfer',
    points: [
      'Banks assume no liability for delay, loss in transit, mutilation, or errors in transmission of messages or documents, or translation/interpretation of technical terms.',
      'CRITICAL PROTECTION: If a nominated bank determines a presentation is complying and forwards documents to the issuing/confirming bank, the issuing/confirming bank MUST honour/negotiate or reimburse EVEN IF the documents are LOST IN TRANSIT!',
    ],
  },
  {
    number: 'Article 36',
    title: 'Force Majeure',
    titleBn: 'অনিবার্য পরিস্থিতি (ফোর্স ম্যাজিওর)',
    category: 'Disclaimers & Transfer',
    points: [
      'Banks assume no liability for interruption of business by Acts of God, riots, civil commotions, insurrections, wars, acts of terrorism, strikes, lockouts, or other causes beyond their control.',
      'Upon resuming business, a bank will NOT honour or negotiate under a credit that expired during such interruption.',
    ],
  },
  {
    number: 'Article 37',
    title: 'Disclaimer for Acts of an Instructed Party',
    titleBn: 'নির্দেশিত পক্ষের কাজের দায়মুক্তি',
    category: 'Disclaimers & Transfer',
    points: [
      'A bank utilizing another bank\'s services to execute applicant instructions does so for the account and at the risk of the applicant.',
      'Issuing/advising bank assumes no liability if instructions transmitted are not carried out; instructing bank is liable for charges that cannot be collected from the designated party.',
      'Applicant is bound by and liable to indemnify banks against all obligations imposed by foreign laws and usages.',
    ],
  },
  {
    number: 'Article 38',
    title: 'Transferable Credits',
    titleBn: 'ট্রান্সফারেবল (হস্তান্তরযোগ্য) এল/সি',
    category: 'Disclaimers & Transfer',
    points: [
      'A bank has no obligation to transfer a credit except to the extent and in the manner expressly consented to by that bank.',
      'A credit may be transferred ONLY if expressly designated as "transferable" by the issuing bank.',
      'Can be transferred in part to more than one second beneficiary if partial drawings/shipments are allowed, but CANNOT be re-transferred to a third beneficiary (returning to first beneficiary is not a prohibited transfer).',
      'Transferred credit must accurately reflect original terms EXCEPT: credit amount, unit price, expiry date, period for presentation, and latest shipment date may be reduced/curtailed; insurance % may be increased to meet original coverage; first beneficiary\'s name may replace applicant\'s name.',
      'First beneficiary has the right to substitute its own invoice and draft for amounts not exceeding the original credit.',
    ],
  },
  {
    number: 'Article 39',
    title: 'Assignment of Proceeds',
    titleBn: 'এল/সি অর্থের অ্যাসাইনমেন্ট',
    category: 'Disclaimers & Transfer',
    points: [
      'Even if a credit is NOT stated to be transferable, the beneficiary may assign any proceeds to which it may be or become entitled under the credit in accordance with applicable law.',
      'Relates ONLY to the assignment of proceeds and NOT to the assignment of the right to perform under the credit.',
    ],
  },
];

export const EUCP_2_1_ARTICLES: { number: string; title: string; summary: string }[] = [
  { number: 'e1', title: 'Scope of eUCP Version 2.1', summary: 'Supplements UCP 600 to accommodate presentation of electronic records alone or in combination with paper documents (aligned with UNCITRAL MLETR).' },
  { number: 'e2', title: 'Relationship of eUCP to UCP 600', summary: 'eUCP credits are also subject to UCP 600; where eUCP rules produce a different result, eUCP prevails.' },
  { number: 'e3', title: 'Definitions (Updated in v2.1)', summary: 'Defines electronic record, electronic signature, data processing system, format, notice of completeness, and explicitly adds "Electronic Transferable Record (ETR)".' },
  { number: 'e4', title: 'Electronic Records & Paper Docs v. Goods/Services', summary: 'Banks deal only with electronic records/documents and never with underlying goods, services, or performance.' },
  { number: 'e5', title: 'Format', summary: 'An eUCP credit must specify the format of each electronic record; if not specified, any format is acceptable.' },
  { number: 'e6', title: 'Presentation', summary: 'Presenter must provide a "Notice of Completeness" when presentation of electronic records (and any paper docs) is complete; bank cannot examine until received.' },
  { number: 'e7', title: 'Examination', summary: '5-banking-day examination clock starts the banking day AFTER receipt of the Notice of Completeness (or last electronic record).' },
  { number: 'e8', title: 'Notice of Refusal', summary: 'Follows UCP 600 Art. 16; if bank receives no disposal instructions within 30 calendar days, it may return paper docs and dispose of electronic records without liability.' },
  { number: 'e9', title: 'Originals and Copies', summary: 'Any UCP requirement for presentation of one or more originals or copies of an electronic record is satisfied by presenting ONE electronic record.' },
  { number: 'e10', title: 'Date of Issuance', summary: 'Unless an electronic record contains a specific date of issuance, the date it appears to have been sent/dispatched is deemed the date of issuance.' },
  { number: 'e11', title: 'Transport', summary: 'If an electronic transport record lacks a specific shipment date, the date of issuance of the electronic record is deemed the date of shipment.' },
  { number: 'e12', title: 'Data Corruption of an Electronic Record', summary: 'If an electronic record appears corrupted after receipt, the bank may request re-presentation within 30 calendar days (suspending the 5-day examination clock).' },
  { number: 'e13', title: 'Additional Disclaimer of Liability under eUCP', summary: 'Banks bear no liability for verifying authenticity of electronic signatures/senders or data processing system failures beyond their reasonable control.' },
  { number: 'e14', title: 'Force Majeure', summary: 'Extends UCP 600 Force Majeure to cyber/systemic outages, telecommunications disruption, and external electronic infrastructure failures.' },
];

export const EKYC_GUIDELINES_POINTS: EkycPointGroup[] = [
  {
    id: 'ekyc-1',
    number: 1,
    title: 'Regulatory Basis & Scope (Bangladesh Bank / BFIU)',
    titleBn: 'নিয়ন্ত্রক ভিত্তি ও আওতা (বাংলাদেশ ব্যাংক / বিএফআইইউ)',
    tag: 'BFIU Circular 25+',
    points: [
      'Issued by Bangladesh Financial Intelligence Unit (BFIU) under Bangladesh Bank to enable 100% paperless, remote digital customer onboarding.',
      'Applies to Scheduled Banks, Finance Companies (NBFIs), Mobile Financial Service (MFS) providers, Payment Service Providers (PSPs/PSOs), Insurance companies, and Capital Market intermediaries.',
      'Replaces manual physical KYC forms and wet-ink signatures with instant digital NID verification and biometric/facial authentication.',
    ],
  },
  {
    id: 'ekyc-2',
    number: 2,
    title: 'Simplified e-KYC (Financial Inclusion Tier)',
    titleBn: 'সিম্পলিফায়েড ই-কেওয়াইসি (সীমিত লেনদেন)',
    tag: 'Up to BDT 1,00,000',
    points: [
      'Designed for low-risk retail customers, students, farmers, and remote unbanked citizens to open accounts within minutes.',
      'Monthly transaction cap: Up to BDT 1,00,000 (one lakh taka) per month across simplified digital accounts.',
      'Requires minimal customer profile fields (Name, NID, DOB, Live Photo, Mobile Number, Nominee) with automated EC NID match.',
      'Upgradeable to Regular e-KYC anytime once additional CDD information (income proof, profession, address verification) is captured.',
    ],
  },
  {
    id: 'ekyc-3',
    number: 3,
    title: 'Regular e-KYC (Full Banking Tier)',
    titleBn: 'রেগুলার ই-কেওয়াইসি (পূর্ণাঙ্গ ব্যাংকিং)',
    tag: 'Full CDD',
    points: [
      'No simplified monthly ceiling — supports full retail, SME, payroll, and savings/current banking accounts subject to bank transaction profile (TP).',
      'Captures complete Customer Due Diligence (CDD): Source of Funds (SoF), Occupation/Business details, Monthly Income, Expected Transaction Profile (TP), Present & Permanent Address, and Nominee details.',
      'Requires automated Customer Risk Grading (Low, Medium, High) before account activation.',
    ],
  },
  {
    id: 'ekyc-4',
    number: 4,
    title: 'NID Database Integration & Biometric Verification',
    titleBn: 'এনআইডি ডাটাবেজ ও বায়োমেট্রিক যাচাইকরণ',
    tag: 'EC NID + Liveness',
    points: [
      'Real-time API verification of National Identity (NID) number, Date of Birth, and demographic fields directly against the Election Commission (EC) NID database.',
      'Mandatory live photo capture with AI Liveness Detection (anti-spoofing against printed photos/videos) matched against the official EC NID photograph.',
      'Alternative biometric fingerprint matching via certified biometric scanner at bank branches, sub-branches, or agent banking outlets.',
      'Match score must meet the bank/BFIU minimum biometric threshold; borderline scores escalate to human compliance review (HITL).',
    ],
  },
  {
    id: 'ekyc-5',
    number: 5,
    title: 'Non-Resident Bangladeshi (NRB) e-KYC Onboarding',
    titleBn: 'প্রবাসী বাংলাদেশি (এনআরবি) ই-কেওয়াইসি',
    tag: 'NRB Digital',
    points: [
      'NRBs holding a valid Bangladeshi NID can complete remote e-KYC via approved mobile/web banking portals from abroad.',
      'Supplementary digital upload of valid Passport, Visa / Work Permit / Residence Card, and foreign address proof is collected alongside EC NID verification.',
      'Supports NITA, NFCD, RFCD, and inward remittance savings accounts compliant with FERA 1947 and Bangladesh Bank FX guidelines.',
    ],
  },
  {
    id: 'ekyc-6',
    number: 6,
    title: 'Risk-Based Approach, PEP & Sanctions Screening',
    titleBn: 'ঝুঁকি-ভিত্তিক যাচাই, পিইপি ও স্যাংশন স্ক্রিনিং',
    tag: 'AML / CFT',
    points: [
      'Mandatory real-time screening against UNSC Consolidated Sanctions Lists, BFIU domestic lists, OFAC/EU lists, and Politically Exposed Persons (PEP / IP) databases prior to activation.',
      'High-risk customers and PEPs require mandatory Enhanced Due Diligence (EDD), Senior Management approval (HITL), and verified Source of Wealth.',
      'Automated Transaction Profile (TP) alerts monitor unusual cash deposits, structuring, or rapid pass-through flows.',
    ],
  },
  {
    id: 'ekyc-7',
    number: 7,
    title: 'Mandatory Fallback Mechanism (Paper KYC)',
    titleBn: 'বাধ্যতামূলক ফলব্যাক (ম্যানুয়াল কেওয়াইসি)',
    tag: 'Zero Denial',
    points: [
      'If e-KYC fails due to EC NID server downtime, worn fingerprints, facial mismatch (aging/medical change), or low network connectivity, banks MUST seamlessly fall back to traditional paper-based KYC.',
      'No eligible customer may be unfairly denied banking access solely due to an automated biometric or technical error.',
    ],
  },
  {
    id: 'ekyc-8',
    number: 8,
    title: 'Data Security, Audit Trail, Retention & Reporting',
    titleBn: 'তথ্য নিরাপত্তা, অডিট লগ ও সংরক্ষণ',
    tag: '5-Yr Retention',
    points: [
      'End-to-end encryption (TLS in transit, AES-256 at rest) for NID payloads, live selfies, OTP logs, GPS/IP metadata, and digital consent.',
      'Immutable audit trail recording timestamp, verification score, officer/system ID, and consent acceptance for Bangladesh Bank & BFIU inspection.',
      'Minimum 5-year record retention after termination of the customer relationship (as mandated by Money Laundering Prevention Act, 2012).',
      'Periodic KYC Refresh: High-Risk accounts every 1 year, Medium-Risk every 2–3 years, Low-Risk every 5 years; quarterly e-KYC progress & compliance reports submitted to BFIU/Bangladesh Bank.',
    ],
  },
];

export const CPU_BANKING_OPERATIONS_POINTS: EkycPointGroup[] = [
  {
    id: 'cpu-ops-1',
    number: 1,
    title: 'Central Payment Unit (CPU) — Bangladesh Bank ICC / BRPD Model',
    titleBn: 'সেন্ট্রাল পেমেন্ট ইউনিট (সিপিইউ) — কেন্দ্রীয় অপারেশন',
    tag: 'BRPD ICC',
    points: [
      'Centralizes Payment Instructions (PI), Reimbursement Authorizations (RA), SWIFT/RTGS/BEFTN/BACH settlements, and trade-finance back-office processing away from branches.',
      'Enforces strict Maker-Checker-Authorizer (Dual Control / HITL) segregation between Front Office (Branch Sales/RM), Mid Office (Risk/Compliance), and Back Office (CPU Settlement).',
      'Reduces branch operational errors, duplicate postings, sanction breaches, and fraud risk through standardized central reconciliation.',
    ],
  },
  {
    id: 'cpu-ops-2',
    number: 2,
    title: 'Central Processing Unit (CPU) — Bangladesh Bank ICT Security & CBS Controls',
    titleBn: 'আইসিটি সিকিউরিটি ও কোর ব্যাংকিং সিপিইউ নীতিমালা',
    tag: 'ICTD / CSU',
    points: [
      'Bangladesh Bank Guidelines on ICT Security & E-Money Regulations require banks to provision adequate CPU capacity, RAM, storage, and failover clustering to handle peak transaction loads without downtime.',
      'Continuous monitoring of CPU utilization, anomaly spikes, and core banking latency with automated disaster recovery (DR / DC switchover).',
      'Mandatory timely patching of hardware/firmware CPU vulnerabilities (Intel/AMD/ARM advisories) issued by Bangladesh Bank Cyber Security Unit (CSU).',
    ],
  },
];
