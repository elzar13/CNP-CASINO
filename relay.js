// ======================================================================
//  THE RELAY: this is how friends connect when a home network won't let
//  two computers talk directly. Fill in the two lines below, then save.
//
//  Log in at expressturn.com and copy these from your dashboard.
//  They are the TURN username and TURN password, NOT the email and
//  password you log in to the website with.
//  Keep the quote marks. Paste between them.
// ======================================================================

const RELAY_USERNAME = "000000002113664567";
const RELAY_PASSWORD = "Bn4tgNMg9qKvYqDhSHlaWS1HZR4=";

// Copy the server address from your dashboard if it looks different from this.
// If it ends in a number, like :3480, keep the number.
const RELAY_SERVER = "free.expressturn.com:3478";


// ---- nothing to change below here ------------------------------------
{ const user = RELAY_USERNAME.trim(), pass = RELAY_PASSWORD.trim();
  // take just the name and the port, in case "turn:" got pasted in with it
  const [, host, port] = RELAY_SERVER.trim().replace(/^(turns?|stuns?|https?):(\/\/)?/i, '').match(/^([^:/?\s]*):?(\d*)/);
  const ports = [...new Set([port, '3478', '3480'])].filter(p => p && p !== '443').slice(0, 2); // accounts can be on either one
  window.RELAY_ON = !!(user && pass && host);
  window.RELAY_ICE = [{ urls: ['stun:stun.l.google.com:19302'] }];
  if (window.RELAY_ON) window.RELAY_ICE.push({ username: user, credential: pass,
    urls: [...ports.flatMap(p => ['udp', 'tcp'].map(t => 'turn:' + host + ':' + p + '?transport=' + t)), 'turns:' + host + ':443?transport=tcp'] });
  // the lobby and each game pick their settings up from here
  for (const k of ['CASINO_PEER', 'BRAINJACK_PEER', 'HMB_PEER', 'BRAINDRAIN_PEER']) window[k] = { config: { iceServers: window.RELAY_ICE } };
}
