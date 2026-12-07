/**
 * guide-data.js
 * Περιεχόμενο του Οδηγού (Guide): δομημένο για απόδοση σε HTML και PDF.
 */

const GUIDE_DATA = {
  el: {
    title: "Ο Οδηγός AI για Σχολικές Εργασίες: Έκδοση 2026",
    sections: [
      {
        id: "part1",
        title: "Μέρος 1: Πώς να ζητάς βοήθεια για μια σχολική εργασία",
        content: `
          <p>Γράψε πρώτα τι έχεις καταλάβει ή πού δυσκολεύεσαι. Ζήτησε από το AI μια εξήγηση, μια ερώτηση ή σχόλια για τη δική σου προσπάθεια.</p>
          <div class="guide-table-wrapper">
            <table class="guide-table">
              <thead><tr><th>Φάση</th><th>Παράδειγμα Prompt</th><th>Τι κάνει</th></tr></thead>
              <tbody>
                <tr><td>Κατανόηση</td><td>"Δεν καταλαβαίνω τι ζητάει η άσκηση. Μπορείς να μου το εξηγήσεις με δικά σου λόγια;"</td><td>Το AI ξαναγράφει την εκφώνηση απλά.</td></tr>
                <tr><td>Έρευνα</td><td>"Θέλω να γράψω για τον Β' Παγκόσμιο Πόλεμο. Ποια είναι τα 3 πιο σημαντικά γεγονότα που πρέπει να ξέρω;"</td><td>Το AI δίνει κατεύθυνση, όχι έτοιμη εργασία.</td></tr>
                <tr><td>Οργάνωση</td><td>"Έχω αυτές τις ιδέες: [λίστα]. Πώς μπορώ να τις οργανώσω σε παραγράφους;"</td><td>Το AI προτείνει δομή, αλλά ο μαθητής γράφει.</td></tr>
                <tr><td>Σύνθεση</td><td>"Έγραψα αυτή την παράγραφο: [κείμενο]. Τι της λείπει;"</td><td>Το AI κάνει κριτική, όχι ξαναγράψιμο.</td></tr>
                <tr><td>Έλεγχος</td><td>"Έχω τελειώσει την εργασία. Πού υπάρχουν λογικά κενά;"</td><td>Το AI εντοπίζει αδυναμίες, αλλά ο μαθητής τις διορθώνει.</td></tr>
              </tbody>
            </table>
          </div>
          <h4>Αιτήματα που καλό είναι να αποφεύγεις:</h4>
          <ul>
            <li>"Γράψε μου"</li>
            <li>"Φτιάξε μου"</li>
            <li>"Δώσε μου έτοιμο"</li>
            <li>"Κάνε την εργασία"</li>
            <li>"Αντί για μένα"</li>
          </ul>
          <p><strong>Αντικατάσταση με:</strong> "Βοήθησέ με να", "Πώς μπορώ να", "Τι λείπει από", "Πού κάνω λάθος".</p>
        `
      },
      {
        id: "part2",
        title: "Μέρος 2: Από την ιδέα στην παράδοση της εργασίας",
        content: `
          <p>Έξι βήματα για να οργανώσεις μια σχολική εργασία:</p>
          <div class="guide-table-wrapper">
            <table class="guide-table">
              <thead><tr><th>Βήμα</th><th>Τι κάνεις</th><th>Προτεινόμενο εργαλείο</th></tr></thead>
              <tbody>
                <tr><td>1. Κατανόηση</td><td>Διάβασε προσεκτικά την εκφώνηση. Γράψε με δικά σου λόγια τι ζητάει.</td><td>Σχολικό βιβλίο / εκπαιδευτικός</td></tr>
                <tr><td>2. Ιδέες</td><td>Σημείωσε τις πρώτες ιδέες σου.</td><td>Miro AI / Xmind</td></tr>
                <tr><td>3. Έρευνα</td><td>Βρες πληροφορίες από 3 διαφορετικές πηγές.</td><td>Επίσημες πηγές / σχολικό βιβλίο</td></tr>
                <tr><td>4. Δομή</td><td>Οργάνωσε τις ιδέες σε περίγραμμα (εισαγωγή, κύρια σημεία, συμπέρασμα).</td><td>Notion AI / Obsidian</td></tr>
                <tr><td>5. Σύνθεση</td><td>Γράψε μόνος σου. Το AI μόνο για ερωτήσεις.</td><td>Κανένα</td></tr>
                <tr><td>6. Έλεγχος</td><td>Διάβασε δυνατά. Έλεγξε ορθογραφία, ροή, λογική.</td><td>Grammarly / Hemingway</td></tr>
              </tbody>
            </table>
          </div>
        `
      },
      {
        id: "part3",
        title: "Μέρος 3: Πώς να ελέγχεις τις απαντήσεις του AI",
        content: `
          <p>Μια απάντηση μπορεί να ακούγεται πειστική και να περιέχει λάθη. Έλεγξε αν απαντά στην ερώτηση, αν δίνει χρήσιμα παραδείγματα και αν συμφωνεί με το σχολικό βιβλίο.</p>
          <div class="guide-table-wrapper">
            <table class="guide-table">
              <thead><tr><th>Τι βλέπεις</th><th>Τι σημαίνει</th><th>Πώς το διορθώνεις</th></tr></thead>
              <tbody>
                <tr><td>Γενικότητες χωρίς παραδείγματα</td><td>Δεν εξηγεί αρκετά το θέμα</td><td>Ζήτα συγκεκριμένα παραδείγματα</td></tr>
                <tr><td>Η γλώσσα είναι υπερβολικά επίσημη</td><td>Η διατύπωση δυσκολεύει την κατανόηση</td><td>Ζήτα να το πει απλά, σαν να εξηγεί σε φίλο</td></tr>
                <tr><td>Επαναλαμβάνεται</td><td>Δεν προσθέτει χρήσιμες πληροφορίες</td><td>Ζήτησε να εξηγήσει το σημείο που δεν κατάλαβες</td></tr>
                <tr><td>Δεν υπάρχουν πηγές</td><td>Δεν μπορείς να ελέγξεις εύκολα την πληροφορία</td><td>Ζήτησε πηγές και έλεγξε αν υπάρχουν και αν στηρίζουν την απάντηση</td></tr>
              </tbody>
            </table>
          </div>
          <h4>Φράσεις που συχνά περισσεύουν (δεν αποδεικνύουν χρήση AI):</h4>
          <ul>
            <li>"Είναι σημαντικό να..."</li>
            <li>"Όπως είναι γνωστό..."</li>
            <li>"Στη σύγχρονη εποχή..."</li>
            <li>"Αναμφισβήτητα..."</li>
          </ul>
        `
      },
      {
        id: "part4",
        title: "Μέρος 4️⃣: Επίσημες δημόσιες εκπαιδευτικές πηγές",
        content: `
          <p>Το ΙΕΠ και το Υπουργείο Παιδείας διαθέτουν επίσημες εκπαιδευτικές πλατφόρμες που συμπληρώνουν τη χρήση εργαλείων AI. Η δημόσια παρακολούθηση βίντεο του Ψηφιακού Φροντιστηρίου δεν απαιτεί εγγραφή· για πρόσθετο υλικό στο LMS μπορεί να απαιτούνται κωδικοί ΠΣΔ.</p>
          <div class="guide-table-wrapper">
            <table class="guide-table">
              <thead><tr><th>Πλατφόρμα</th><th>Τι προσφέρει</th><th>Σύνδεσμος</th></tr></thead>
              <tbody>
                <tr>
                  <td>Αίσωπος</td>
                  <td>Εκατοντάδες επιστημονικά και παιδαγωγικά πιστοποιημένα ψηφιακά διδακτικά σενάρια, ανά βαθμίδα και μάθημα.</td>
                  <td><a href="https://aesop.iep.edu.gr" target="_blank" rel="noopener">aesop.iep.edu.gr ↗</a></td>
                </tr>
                <tr>
                  <td>Δημόσιο Ψηφιακό Φροντιστήριο (ΥΠΑΙΘΑ)</td>
                  <td>Δωρεάν βιντεομαθήματα Ε΄ Δημοτικού–Β΄ Λυκείου και ζωντανή/μαγνητοσκοπημένη προετοιμασία Πανελλαδικών της Γ΄ Λυκείου.</td>
                  <td><a href="https://streaming.digitalschool.gov.gr/" target="_blank" rel="noopener noreferrer">streaming.digitalschool.gov.gr ↗</a></td>
                </tr>
                <tr>
                  <td>Τράπεζα Θεμάτων Διαβαθμισμένης Δυσκολίας</td>
                  <td>Αναζήτηση θεμάτων εξετάσεων Λυκείου ανά μάθημα, με ενδεικτικές απαντήσεις.</td>
                  <td><a href="https://trapeza.iep.edu.gr" target="_blank" rel="noopener">trapeza.iep.edu.gr ↗</a></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p><strong>Σημείωση:</strong> Το AI Tools 4 Kids είναι ανεξάρτητο έργο και δεν συνεργάζεται επίσημα με το ΙΕΠ ή το Υπουργείο Παιδείας. Οι σύνδεσμοι οδηγούν σε εξωτερικές επίσημες εκπαιδευτικές πηγές.</p>
        `
      },
      {
        id: "part5",
        title: "Μέρος 5: Παραδείγματα χρήσης στο σχολείο",
        content: `
          <p>Δες τι μπορείς να κάνεις στις παρακάτω σχολικές εργασίες και πώς να ελέγχεις την απάντηση που παίρνεις.</p>
          <div class="guide-table-wrapper">
            <table class="guide-table">
              <thead><tr><th>Κατάσταση</th><th>❌ Κακή χρήση</th><th>✅ Καλή χρήση</th></tr></thead>
              <tbody>
                <tr><td>Το AI έδωσε λάθος απάντηση</td><td>Το αντιγράφεις έτσι κι αλλιώς</td><td>Ρωτάς "Είσαι σίγουρο/η; Εξήγησέ μου πώς το υπολόγισες" και ελέγχεις μόνος/η σου</td></tr>
                <tr><td>Δεν καταλαβαίνεις μια έννοια</td><td>Ζητάς "Δώσε μου την απάντηση"</td><td>Ζητάς "Εξήγησέ το με ένα παράδειγμα από την καθημερινότητα"</td></tr>
                <tr><td>Πρέπει να παραδώσεις μια έκθεση</td><td>Αντιγράφεις το κείμενο του AI αυτούσιο</td><td>Το χρησιμοποιείς για ιδέες και δομή, γράφεις μόνος/η σου το τελικό κείμενο</td></tr>
                <tr><td>Ένας φίλος σου λέει ότι το κείμενό του "το έγραψε το AI"</td><td>Δεν το σχολιάζεις, "όλοι το κάνουν"</td><td>Του προτείνεις να το ξαναγράψει με δικά του λόγια, έτσι μαθαίνει περισσότερα</td></tr>
                <tr><td>Θέλεις να ελέγξεις αν ένα κείμενο είναι γραμμένο από AI</td><td>Εμπιστεύεσαι 100% κάποιο "AI detector" εργαλείο</td><td>Δεν υπάρχει αξιόπιστος τρόπος να το ξέρεις σίγουρα· τα εργαλεία ανίχνευσης κάνουν συχνά λάθος. Ζήτησε να εξηγήσει με δικά του λόγια τι έγραψε, για να ελέγξεις την κατανόησή του</td></tr>
                <tr><td>Ένα εργαλείο AI προσφέρει υποδείξεις αντί για έτοιμη απάντηση</td><td>Το κλείνεις αμέσως γιατί "χάνεις χρόνο"</td><td>Προτιμάς τη μελέτη με ερωτήσεις, βήματα και επίβλεψη· ελέγχεις πάντοτε την καταλληλότητα του εργαλείου.</td></tr>
              </tbody>
            </table>
          </div>
          <div class="guide-principle">
            <p><strong>Έλεγχος κατανόησης:</strong> Πριν παραδώσεις την εργασία, προσπάθησε να εξηγήσεις με δικά σου λόγια τα βασικά της σημεία. Ξαναδιάβασε όσα σε δυσκολεύουν.</p>
          </div>
        `
      },
      {
        id: "part6",
        title: "Μέρος 6: Σύντομος οδηγός ανά μάθημα",
        content: `
          <div class="guide-table-wrapper">
            <table class="guide-table">
              <thead><tr><th>Τομέας</th><th>Χρήσιμο prompt</th><th>Αίτημα προς αποφυγή</th></tr></thead>
              <tbody>
                <tr><td>Έκθεση</td><td>"Βοήθησέ με να οργανώσω τις ιδέες μου για..."</td><td>"Γράψε μου έκθεση"</td></tr>
                <tr><td>Μαθηματικά</td><td>"Πού έκανα λάθος σε αυτή την άσκηση;"</td><td>"Λύσε μου την άσκηση"</td></tr>
                <tr><td>Ιστορία</td><td>"Ποια είναι η πιο συνηθισμένη παρανόηση για..."</td><td>"Πες μου όλα για..."</td></tr>
                <tr><td>Φυσική</td><td>"Εξήγησέ μου την έννοια σαν να είμαι 10 χρονών"</td><td>"Δώσε μου τον τύπο"</td></tr>
                <tr><td>Ξένες γλώσσες</td><td>"Διόρθωσε το κείμενό μου αλλά εξήγησε κάθε αλλαγή"</td><td>"Μετάφρασέ το"</td></tr>
              </tbody>
            </table>
          </div>
          <div class="guide-principle">
            <p><strong>Πριν παραδώσεις:</strong> Γράψε το τελικό κείμενο με δικά σου λόγια και έλεγξε τις πληροφορίες που χρησιμοποίησες.</p>
          </div>
        `
      },
      {
        id: "part7",
        title: "Μέρος 7️⃣: Οι 4 ερωτήσεις πριν, κατά και μετά τη χρήση AI",
        content: `
          <p>Οι ακόλουθες τέσσερις ερωτήσεις σε βοηθούν να αποφασίσεις πότε χρειάζεσαι AI και πώς να ελέγξεις την απάντησή του.</p>
          <div class="guide-table-wrapper">
            <table class="guide-table">
              <thead><tr><th>Βήμα</th><th>Η ερώτηση</th><th>Παράδειγμα</th></tr></thead>
              <tbody>
                <tr><td><strong>1. Ανάθεση</strong></td><td>Είναι αυτή η δουλειά κατάλληλη να την αναθέσω σε AI, ή πρέπει πρώτα να τη σκεφτώ μόνος/η μου;</td><td>✓ "Εξήγησέ μου μια έννοια που δεν κατάλαβα" · ✗ "Γράψε ολόκληρη την έκθεσή μου"</td></tr>
                <tr><td><strong>2. Περιγραφή</strong></td><td>Περιέγραψα αρκετά συγκεκριμένα τι χρειάζομαι, ή άφησα το AI να μαντέψει;</td><td>Αντί για "εξήγησέ μου τη φωτοσύνθεση", δοκίμασε "εξήγησέ μου τη φωτοσύνθεση σαν να είμαι 10 χρονών, με ένα παράδειγμα από τον κήπο"</td></tr>
                <tr><td><strong>3. Κριτική Αξιολόγηση</strong></td><td>Ξέρω αρκετά για το θέμα ώστε να καταλάβω αν κάτι στην απάντηση είναι λάθος;</td><td>Αν όχι, ζήτα πηγές, ή έλεγξε την απάντηση σε ένα σχολικό βιβλίο πριν την εμπιστευτείς</td></tr>
                <tr><td><strong>4. Επιμέλεια</strong></td><td>Έλεγξα, διόρθωσα και έκανα δικό μου ό,τι πήρα, ή απλά το αντέγραψα;</td><td>Ξαναδιάβασε το αποτέλεσμα με τα δικά σου λόγια πριν το παραδώσεις. Αν δυσκολεύεσαι να το εξηγήσεις, ξαναδούλεψε τα σημεία αυτά (βλ. Μέρος 5)</td></tr>
              </tbody>
            </table>
          </div>
          <div class="guide-principle">
            <p><strong>Γιατί έχει σημασία η σειρά:</strong> Έλεγξε ιδιαίτερα το τελικό κείμενο: διόρθωσε τυχόν λάθη και βεβαιώσου ότι καταλαβαίνεις όσα γράφεις.</p>
          </div>
          <p style="font-size: 0.85em; color: var(--color-text-muted, #5A6270);">Το πλαίσιο αυτό εμπνεύστηκε από το δωρεάν μάθημα «AI Fluency» του <a href="https://academy.claude.com" target="_blank" rel="noopener">Claude Academy</a> (Anthropic), προσαρμοσμένο εδώ σε απλή γλώσσα για μαθητές.</p>
          <p>Μπορείς να κατεβάσεις τον οδηγό δωρεάν και να τον χρησιμοποιήσεις στη μελέτη σου.</p>
          <button id="pdfDownloadBtn" class="guide-download-btn">📄 Κατέβασε τον οδηγό σε PDF</button>
        `
      }
    ]
  },
  en: {
    title: "The AI Guide for School Assignments: 2026 Edition",
    sections: [
      {
        id: "part1",
        title: "Part 1: How to ask for help with schoolwork",
        content: `
          <p>Start by writing down what you understand or where you are stuck. Ask AI for an explanation, a question or feedback on your own work.</p>
          <div class="guide-table-wrapper">
            <table class="guide-table">
              <thead><tr><th>Phase</th><th>Example Prompt</th><th>What it does</th></tr></thead>
              <tbody>
                <tr><td>Understanding</td><td>"I don't understand what the exercise is asking. Can you explain it in your own words?"</td><td>AI rephrases the assignment simply.</td></tr>
                <tr><td>Research</td><td>"I want to write about WWII. What are the 3 most important events I should know?"</td><td>AI gives direction, not a ready-made essay.</td></tr>
                <tr><td>Organization</td><td>"I have these ideas: [list]. How can I organize them into paragraphs?"</td><td>AI suggests structure, but the student writes.</td></tr>
                <tr><td>Composition</td><td>"I wrote this paragraph: [text]. What is it missing?"</td><td>AI critiques, doesn't rewrite.</td></tr>
                <tr><td>Review</td><td>"I've finished the assignment. Where are the logical gaps?"</td><td>AI identifies weaknesses, student fixes them.</td></tr>
              </tbody>
            </table>
          </div>
          <h4>Requests to avoid when doing schoolwork:</h4>
          <ul>
            <li>"Write for me"</li>
            <li>"Make for me"</li>
            <li>"Give me ready"</li>
            <li>"Do the assignment"</li>
            <li>"Instead of me"</li>
          </ul>
          <p><strong>Replace with:</strong> "Help me to", "How can I", "What's missing from", "Where am I wrong".</p>
        `
      },
      {
        id: "part2",
        title: "Part 2: From idea to submission",
        content: `
          <p>Six steps for organising a school assignment:</p>
          <div class="guide-table-wrapper">
            <table class="guide-table">
              <thead><tr><th>Step</th><th>What you do</th><th>Suggested tool</th></tr></thead>
              <tbody>
                <tr><td>1. Understanding</td><td>Read the instructions carefully. Write in your own words what they ask you to do.</td><td>Textbook / teacher</td></tr>
                <tr><td>2. Ideas</td><td>Brainstorm. Write down whatever comes to mind, no filter.</td><td>Miro AI / Xmind</td></tr>
                <tr><td>3. Research</td><td>Find information from 3 different sources.</td><td>Official sources / textbook</td></tr>
                <tr><td>4. Structure</td><td>Organize your ideas into an outline (intro, main points, conclusion).</td><td>Notion AI / Obsidian</td></tr>
                <tr><td>5. Composition</td><td>Write it yourself. AI only for questions.</td><td>None</td></tr>
                <tr><td>6. Review</td><td>Read it out loud. Check spelling, flow, logic.</td><td>Grammarly / Hemingway</td></tr>
              </tbody>
            </table>
          </div>
        `
      },
      {
        id: "part3",
        title: "Part 3: How to check AI answers",
        content: `
          <p>An answer can sound convincing and still contain mistakes. Check whether it answers the question, gives useful examples and agrees with your textbook.</p>
          <div class="guide-table-wrapper">
            <table class="guide-table">
              <thead><tr><th>What you see</th><th>What it means</th><th>How to fix it</th></tr></thead>
              <tbody>
                <tr><td>Generalities with no examples</td><td>The explanation lacks detail</td><td>Ask for specific examples</td></tr>
                <tr><td>The language is overly formal</td><td>The wording makes the answer difficult to understand</td><td>Ask it to say it simply, like explaining to a friend</td></tr>
                <tr><td>It keeps repeating itself</td><td>The answer adds little useful information</td><td>Ask for an explanation of the point you did not understand</td></tr>
                <tr><td>No sources given</td><td>The information is difficult to verify</td><td>Ask for sources and check that they exist and support the answer</td></tr>
              </tbody>
            </table>
          </div>
          <h4>Phrases that are often unnecessary (they do not prove AI authorship):</h4>
          <ul>
            <li>"It is important to..."</li>
            <li>"As is well known..."</li>
            <li>"In today's modern world..."</li>
            <li>"Undoubtedly..."</li>
          </ul>
        `
      },
      {
        id: "part4",
        title: "Part 4️⃣: Official public education resources",
        content: `
          <p>The Greek Institute of Educational Policy (IEP) and Ministry of Education provide official resources that complement AI tools. Public Digital Tutoring videos require no registration; extra LMS materials may require Greek School Network credentials.</p>
          <div class="guide-table-wrapper">
            <table class="guide-table">
              <thead><tr><th>Platform</th><th>What it offers</th><th>Link</th></tr></thead>
              <tbody>
                <tr>
                  <td>Aesop</td>
                  <td>Hundreds of scientifically and pedagogically certified digital teaching scenarios, by grade level and subject.</td>
                  <td><a href="https://aesop.iep.edu.gr" target="_blank" rel="noopener">aesop.iep.edu.gr ↗</a></td>
                </tr>
                <tr>
                  <td>Public Digital Tutoring (Greek Ministry of Education)</td>
                  <td>Free recorded lessons for primary years 5–6, lower-secondary and upper-secondary years 1–2, with live/recorded Panhellenic preparation for year 3.</td>
                  <td><a href="https://streaming.digitalschool.gov.gr/" target="_blank" rel="noopener noreferrer">streaming.digitalschool.gov.gr ↗</a></td>
                </tr>
                <tr>
                  <td>Graded Difficulty Question Bank</td>
                  <td>Search past high-school exam questions by subject, with indicative answers.</td>
                  <td><a href="https://trapeza.iep.edu.gr" target="_blank" rel="noopener">trapeza.iep.edu.gr ↗</a></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p><strong>Note:</strong> AI Tools 4 Kids is independent and has no official affiliation with the IEP or the Greek Ministry of Education. These links point to external official education resources.</p>
        `
      },
      {
        id: "part5",
        title: "Part 5: Examples of AI use at school",
        content: `
          <p>These examples show how to use AI during schoolwork and check the answers you receive.</p>
          <div class="guide-table-wrapper">
            <table class="guide-table">
              <thead><tr><th>Situation</th><th>❌ Bad use</th><th>✅ Good use</th></tr></thead>
              <tbody>
                <tr><td>The AI gave a wrong answer</td><td>You copy it anyway</td><td>You ask "Are you sure? Explain how you calculated that" and check it yourself</td></tr>
                <tr><td>You don't understand a concept</td><td>You ask "Just give me the answer"</td><td>You ask "Explain it with an everyday example"</td></tr>
                <tr><td>You have to submit an essay</td><td>You copy the AI's text as-is</td><td>You use it for ideas and structure, then write the final text yourself</td></tr>
                <tr><td>A friend says their text was "written by AI"</td><td>You don't say anything, "everyone does it"</td><td>You suggest they rewrite it in their own words. That's how they actually learn it</td></tr>
                <tr><td>You want to check if a text was written by AI</td><td>You fully trust some "AI detector" tool</td><td>There's no reliable way to know for sure. Detection tools are often wrong. Ask the person to explain what they wrote in their own words to check their understanding.</td></tr>
              </tbody>
            </table>
          </div>
          <div class="guide-principle">
            <p><strong>The rule of thumb:</strong> Before submitting, try to explain the main points in your own words. Revisit anything you find difficult.</p>
          </div>
        `
      },
      {
        id: "part6",
        title: "Part 6: Quick reference by subject",
        content: `
          <div class="guide-table-wrapper">
            <table class="guide-table">
              <thead><tr><th>Subject</th><th>Useful prompt</th><th>Request to avoid</th></tr></thead>
              <tbody>
                <tr><td>Essay</td><td>"Help me organize my ideas about..."</td><td>"Write my essay for me"</td></tr>
                <tr><td>Math</td><td>"Where did I go wrong in this exercise?"</td><td>"Solve this exercise for me"</td></tr>
                <tr><td>History</td><td>"What's the most common misconception about..."</td><td>"Tell me everything about..."</td></tr>
                <tr><td>Physics</td><td>"Explain this concept to me like I'm 10"</td><td>"Give me the formula"</td></tr>
                <tr><td>Foreign languages</td><td>"Correct my text but explain every change"</td><td>"Translate this for me"</td></tr>
              </tbody>
            </table>
          </div>
          <div class="guide-principle">
            <p><strong>Before submitting:</strong> Write the final text in your own words and check the information you used.</p>
          </div>
        `
      },
      {
        id: "part7",
        title: "Part 7️⃣: 4 questions to ask before, during, and after using AI",
        content: `
          <p>These four questions help you decide when to use AI and how to check its answer.</p>
          <div class="guide-table-wrapper">
            <table class="guide-table">
              <thead><tr><th>Step</th><th>The question</th><th>Example</th></tr></thead>
              <tbody>
                <tr><td><strong>1. Delegation</strong></td><td>Is this task actually right to hand to AI, or should I think it through myself first?</td><td>✓ "Explain a concept I didn't understand" · ✗ "Write my whole essay"</td></tr>
                <tr><td><strong>2. Description</strong></td><td>Did I describe specifically enough what I need, or did I leave AI to guess?</td><td>Instead of "explain photosynthesis", try "explain photosynthesis like I'm 10, with an example from a garden"</td></tr>
                <tr><td><strong>3. Discernment</strong></td><td>Do I know enough about the topic to tell if something in the answer is wrong?</td><td>If not, ask for sources, or check the answer against a textbook before trusting it</td></tr>
                <tr><td><strong>4. Diligence</strong></td><td>Did I check, correct, and make my own what I got, or did I just copy it?</td><td>Reread the result in your own words before submitting it. If you find it difficult to explain, revisit those points (see Part 5)</td></tr>
              </tbody>
            </table>
          </div>
          <div class="guide-principle">
            <p><strong>Why the order matters:</strong> Pay particular attention to the final text: correct any errors and make sure you understand what you have written.</p>
          </div>
          <p style="font-size: 0.85em; color: var(--color-text-muted, #5A6270);">This framework was inspired by the free "AI Fluency" course from <a href="https://academy.claude.com" target="_blank" rel="noopener">Claude Academy</a> (Anthropic), adapted here into simple language for students.</p>
          <p>You can download the guide free of charge and use it when studying.</p>
          <button id="pdfDownloadBtn" class="guide-download-btn">📄 Download the guide as PDF</button>
        `
      }
    ]
  }
};
