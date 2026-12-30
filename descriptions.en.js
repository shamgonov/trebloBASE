(function () {
  var D = {
    "1890s": "The 1890s: the age of ragtime, marches and early popular song; the phonograph and the first shellac records.",
    "early 1890s": "Early 1890s: the age of ragtime, marches and early popular song; the phonograph and the first shellac records.",
    "late 1890s": "Late 1890s: the age of ragtime, marches and early popular song; the phonograph and the first shellac records.",
    "1900s": "The 1900s: the turn of the 20th century: vaudeville, ragtime, operetta; the birth of recorded music.",
    "early 1900s": "Early 1900s: the turn of the 20th century: vaudeville, ragtime, operetta; the birth of recorded music.",
    "late 1900s": "Late 1900s: the turn of the 20th century: vaudeville, ragtime, operetta; the birth of recorded music.",
    "1910s": "The 1910s: the age of ragtime, early jazz (New Orleans) and Tin Pan Alley.",
    "early 1910s": "Early 1910s: the age of ragtime, early jazz (New Orleans) and Tin Pan Alley.",
    "late 1910s": "Late 1910s: the age of ragtime, early jazz (New Orleans) and Tin Pan Alley.",
    "1920s": "The 1920s: the jazz age: swing is emerging, blues records, vaudeville, early discs.",
    "early 1920s": "Early 1920s: the jazz age: swing is emerging, blues records, vaudeville, early discs.",
    "late 1920s": "Late 1920s: the jazz age: swing is emerging, blues records, vaudeville, early discs.",
    "1930s": "The 1930s: swing and big bands; the Great Depression and songs of hard times; the golden age of radio.",
    "early 1930s": "Early 1930s: swing and big bands; the Great Depression and songs of hard times; the golden age of radio.",
    "late 1930s": "Late 1930s: swing and big bands; the Great Depression and songs of hard times; the golden age of radio.",
    "1940s": "The 1940s: bebop, jump blues, gospel; wartime songs and postwar boogie.",
    "early 1940s": "Early 1940s: bebop, jump blues, gospel; wartime songs and postwar boogie.",
    "late 1940s": "Late 1940s: bebop, jump blues, gospel; wartime songs and postwar boogie.",
    "1950s": "The 1950s: rock'n'roll is born: Elvis, Chuck Berry, doo-wop; stereo recording and the single era.",
    "early 1950s": "Early 1950s: rock'n'roll is born: Elvis, Chuck Berry, doo-wop; stereo recording and the single era.",
    "late 1950s": "Late 1950s: rock'n'roll is born: Elvis, Chuck Berry, doo-wop; stereo recording and the single era.",
    "1960s": "The 1960s: the British invasion, soul, psychedelia, the folk revival; the Beatles' singles era.",
    "early 1960s": "Early 1960s: the British invasion, soul, psychedelia, the folk revival; the Beatles' singles era.",
    "late 1960s": "Late 1960s: the British invasion, soul, psychedelia, the folk revival; the Beatles' singles era.",
    "1970s": "The 1970s: the decade of rock: hard rock, prog, punk, disco, reggae, funk; analog warmth.",
    "early 1970s": "Early 1970s: the decade of rock: hard rock, prog, punk, disco, reggae, funk; analog warmth.",
    "late 1970s": "Late 1970s: the decade of rock: hard rock, prog, punk, disco, reggae, funk; analog warmth.",
    "1980s": "The 1980s: synthesizers, gated reverb, MTV: synth-pop, hard rock, early electronics.",
    "early 1980s": "Early 1980s: synthesizers, gated reverb, MTV: synth-pop, hard rock, early electronics.",
    "late 1980s": "Late 1980s: synthesizers, gated reverb, MTV: synth-pop, hard rock, early electronics.",
    "1990s": "The 1990s: grunge, boom bap, eurodance and alternative; the switch to digital.",
    "early 1990s": "Early 1990s: grunge, boom bap, eurodance and alternative; the switch to digital.",
    "late 1990s": "Late 1990s: grunge, boom bap, eurodance and alternative; the switch to digital.",
    "2000s": "The 2000s: the production era: autotune, dense mixes, pop-punk, R&B, early indie folk.",
    "early 2000s": "Early 2000s: the production era: autotune, dense mixes, pop-punk, R&B, early indie folk.",
    "late 2000s": "Late 2000s: the production era: autotune, dense mixes, pop-punk, R&B, early indie folk.",
    "2010s": "The 2010s: EDM, the trap wave, minimalist pop and 1980s nostalgia.",
    "early 2010s": "Early 2010s: EDM, the trap wave, minimalist pop and 1980s nostalgia.",
    "late 2010s": "Late 2010s: EDM, the trap wave, minimalist pop and 1980s nostalgia.",
    "2020s": "The 2020s: everything hybrid at once: trap guitars, country-pop, hyperpop and nostalgia for every era.",
    "early 2020s": "Early 2020s: everything hybrid at once: trap guitars, country-pop, hyperpop and nostalgia for every era.",
    "late 2020s": "Late 2020s: everything hybrid at once: trap guitars, country-pop, hyperpop and nostalgia for every era."
  };
  function apply() {
    if (window.TTX) { window.TTX.DESC_EN = D; return true; }
    return false;
  }
  if (!apply()) {
    var n = 0;
    var t = setInterval(function () { if (apply() || ++n > 40) clearInterval(t); }, 50);
  }
})();
