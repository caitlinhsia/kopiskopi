// A made-up song so the app can be tried without a Spotify account.

const LRC = `
[00:01.00]♪
[00:04.00]Steam is rising from the cup
[00:07.50]Morning light is coming up
[00:11.00]Condensed milk and coffee black
[00:14.50]Stir it slow, no turning back
[00:18.00]Kopi, kopi, one more round
[00:21.50]Best seat's in the corner, sit down
[00:25.00]Uncle's humming, radio low
[00:28.50]Nowhere else we need to go
[00:32.00]♪
[00:35.00]Toast with kaya, butter thick
[00:38.50]Soft-boiled eggs, a pepper flick
[00:42.00]Newspapers fold, the fans go round
[00:45.50]Coffee shop's the best in town
[00:49.00]Kopi, kopi, one more round
[00:52.50]Best seat's in the corner, sit down
[00:56.00]Kopi, kopi, don't you go
[00:59.50]Stay a little, take it slow
[01:04.00]♪
`;

/** Draws simple generated cover art and returns it as a data URL. */
function makeArt() {
  const c = document.createElement('canvas');
  c.width = c.height = 300;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 300, 300);
  grad.addColorStop(0, '#7a3e1d');
  grad.addColorStop(1, '#e0a458');
  g.fillStyle = grad;
  g.fillRect(0, 0, 300, 300);
  g.fillStyle = 'rgba(255,255,255,0.9)';
  g.beginPath();
  g.ellipse(150, 170, 70, 22, 0, 0, Math.PI * 2);
  g.fill();
  g.fillRect(80, 110, 140, 60);
  g.beginPath();
  g.ellipse(150, 110, 70, 22, 0, 0, Math.PI * 2);
  g.fillStyle = '#3b1f0e';
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.9)';
  g.lineWidth = 10;
  g.beginPath();
  g.arc(228, 140, 22, -Math.PI / 2, Math.PI / 2);
  g.stroke();
  return c.toDataURL('image/png');
}

export function demoTrack() {
  return {
    id: 'demo',
    name: 'One More Round',
    artists: 'The Kopitiam Band',
    album: 'Demo',
    artUrl: makeArt(),
    durationMs: 66000,
  };
}

export const demoLrc = LRC;
