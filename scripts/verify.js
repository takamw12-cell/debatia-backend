/**
 * DebatIA — vérification automatique de bout en bout.
 * Lance le vrai serveur sur un port libre, joue une partie complète avec de
 * vrais clients Socket.io, puis affiche une ligne OK / ÉCHEC par contrôle.
 * Usage : npm run verify        (code de sortie 0 = tout passe)
 */

const { spawn } = require('child_process');
const net = require('net');
const path = require('path');
const { io: connecter } = require('socket.io-client');

const BUDGET_HEALTH_MS = 200; // /health doit répondre en moins de 200 ms (médiane)
const resultats = [];

function controle(nom, ok, detail = '') {
  resultats.push({ nom, ok });
  console.log(`${ok ? 'OK   ' : 'ÉCHEC'} ${nom}${detail ? ` — ${detail}` : ''}`);
}

function portLibre() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once('error', reject);
    s.listen(0, () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** Attend le prochain événement `nom` sur `socket` (null si rien avant `ms`). */
function attendre(socket, nom, ms = 2000) {
  return new Promise((resolve) => {
    const minuteur = setTimeout(() => {
      socket.off(nom, recu);
      resolve(null);
    }, ms);
    function recu(donnees) {
      clearTimeout(minuteur);
      resolve(donnees ?? {});
    }
    socket.once(nom, recu);
  });
}

async function attendreServeur(base) {
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch(`${base}/health`);
      if (r.ok) return true;
    } catch (_) { /* pas encore prêt */ }
    await pause(100);
  }
  return false;
}

async function main() {
  const port = await portLibre();
  const base = `http://127.0.0.1:${port}`;
  const serveur = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let journal = '';
  serveur.stdout.on('data', (d) => (journal += d));
  serveur.stderr.on('data', (d) => (journal += d));

  const clients = [];
  const client = () => {
    const s = connecter(base, { transports: ['websocket'], forceNew: true });
    clients.push(s);
    return s;
  };

  try {
    const pret = await attendreServeur(base);
    controle('Le serveur démarre', pret);
    if (!pret) throw new Error('serveur injoignable');

    /* ── HTTP ─────────────────────────────────────────────── */
    const racine = await (await fetch(`${base}/`)).json();
    controle('GET / annonce le service', racine.service === 'debatia-backend' && racine.status === 'ok');

    const inconnue = await fetch(`${base}/rooms/salle-inexistante`);
    controle('GET /rooms/<inconnue> répond 404', inconnue.status === 404);

    const durees = [];
    for (let i = 0; i < 20; i++) {
      const t0 = performance.now();
      await (await fetch(`${base}/health`)).json();
      durees.push(performance.now() - t0);
    }
    durees.sort((a, b) => a - b);
    const mediane = durees[10];
    controle(`/health sous ${BUDGET_HEALTH_MS} ms`, mediane < BUDGET_HEALTH_MS, `médiane ${mediane.toFixed(1)} ms`);

    /* ── Entrée en salle ──────────────────────────────────── */
    const alice = client();
    const bob = client();

    alice.emit('join-room', { roomId: 'a', playerName: 'Alice' });
    controle('Nom de salle trop court refusé', !!(await attendre(alice, 'join-error')));

    const entree = attendre(alice, 'join-success');
    const etatSeul = attendre(alice, 'room-update');
    alice.emit('join-room', { roomId: 'Arene-Test', playerName: 'Alice' });
    const ok1 = await entree;
    const maj1 = await etatSeul;
    controle('Alice entre (salle mise en minuscules)', ok1?.roomId === 'arene-test');
    controle('Seule, la salle n’est pas prête', maj1?.count === 1 && maj1?.ready === false);

    alice.emit('submit-audio', { text: 'Seule dans l’arène.' });
    controle('Débattre seul est refusé', !!(await attendre(alice, 'join-error')));

    const doublon = client();
    doublon.emit('join-room', { roomId: 'arene-test', playerName: 'alice' });
    controle('Prénom déjà pris refusé', !!(await attendre(doublon, 'join-error')));

    const annonce = attendre(alice, 'defi-divin');
    const etatDeux = attendre(alice, 'room-update');
    bob.emit('join-room', { roomId: 'arene-test', playerName: 'Bob' });
    const maj2 = await etatDeux;
    controle('Bob entre, la salle est prête', maj2?.count === 2 && maj2?.ready === true);
    controle('L’arrivée de Bob est annoncée à Alice', (await annonce)?.player === 'Bob');

    /* ── Débat : arguments, combo, verdict ────────────────── */
    const recuParBob = attendre(bob, 'new-argument');
    alice.emit('submit-audio', { text: 'Premier argument.', durationMs: 1200 });
    const arg = await recuParBob;
    controle('Un argument est diffusé à toute la salle', arg?.player === 'Alice' && arg?.text === 'Premier argument.');

    const combo = attendre(bob, 'combo-divin');
    alice.emit('submit-audio', { text: 'Deuxième.' });
    alice.emit('submit-audio', { text: 'Troisième.' });
    controle('Combo Divin après 3 arguments de suite', (await combo)?.player === 'Alice');

    const verdictAuto = attendre(bob, 'verdict');
    bob.emit('submit-audio', { text: 'Réponse de Bob.' });
    bob.emit('submit-audio', {}); // sans texte : transcription simulée
    alice.emit('submit-audio', { text: 'Sixième argument.' });
    const v = await verdictAuto;
    controle('Verdict automatique au 6e argument', v?.winner === 'Alice' && v?.totalArguments === 6, v ? `gagnant ${v.winner}` : 'aucun verdict');

    const salle = await (await fetch(`${base}/rooms/ARENE-TEST`)).json();
    controle('GET /rooms/<salle> donne joueurs et arguments', salle.players?.length === 2 && salle.arguments === 6);

    /* ── Historique, joker, verdict manuel ────────────────── */
    const carla = client();
    const historique = attendre(carla, 'history');
    carla.emit('join-room', { roomId: 'arene-test', playerName: 'Carla' });
    controle('Un nouvel arrivant reçoit l’historique', (await historique)?.arguments?.length === 6);

    const jokerAnnonce = attendre(alice, 'joker-activated');
    const jokerVerdict = attendre(alice, 'verdict', 3500);
    bob.emit('joker-activated');
    controle('Le joker est annoncé', (await jokerAnnonce)?.player === 'Bob');
    controle('Le joker déclenche un verdict', !!(await jokerVerdict));

    bob.emit('joker-activated');
    controle('Le joker ne sert qu’une fois', !!(await attendre(bob, 'join-error')));

    const manuel = attendre(bob, 'verdict');
    alice.emit('request-verdict');
    controle('Verdict à la demande', !!(await manuel));

    /* ── Sortie et nettoyage ──────────────────────────────── */
    const depart = attendre(alice, 'room-update');
    carla.emit('leave-room');
    controle('Un départ met la salle à jour', (await depart)?.count === 2);

    clients.forEach((s) => s.disconnect());
    await pause(300);
    const apres = await fetch(`${base}/rooms/arene-test`);
    controle('Une salle vide est supprimée', apres.status === 404);
  } catch (err) {
    controle('Exécution sans erreur', false, err.message);
  } finally {
    clients.forEach((s) => s.disconnect());
    serveur.kill();
  }

  const echecs = resultats.filter((r) => !r.ok);
  console.log(`\n${resultats.length - echecs.length}/${resultats.length} contrôles passés`);
  if (echecs.length > 0) {
    console.log('\n--- journal du serveur ---\n' + journal);
    process.exit(1);
  }
  process.exit(0);
}

main();
