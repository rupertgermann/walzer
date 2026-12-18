// Sonnwend: F# phrygian dominant goa trance (0-16 the groove builds, 16-32
// the first peak, 32-40 a break, 40-48 the drop, 48-56 the theme, then down).
// Intensity: pad and acid, then kick and bass, the drums, the leads.
import { curve, degree, note, saw, sine, song, sound, stack } from "walzerjs";

const comp = { threshold: -14, ratio: 2.4, attack: 0.02, release: 0.12 };
const master = { gain: 1.05, ceiling: -1, compressor: comp };
const hall = (p) => p.roomsize(3.2).roomlp(5000).roomdim(1100)
  .roompredelay(0.02);
// How far the filters are open, a value every eight bars: both peaks wide.
const open = curve([0, .25, .5, .8, 1, .2, .55, 1, .15]).slow(8);
// The theme's roots (F# F# E E G G G G), in scale steps from F#.
const roots = "<0 0 -1 -1 1 1 1 1>";

// Kick: a sine that drops three octaves, and the click of a recording.
// It leaves half a bar of air before each new section.
const kick = stack(
  note("f#1*4").sound("sine").penv(34).pdecay(.045).pcurve(1)
    .adsr(.001, .15, 0, .03).shape(.35).gain(.95).postgain(1.5),
  sound("kick*4").hpf(1200).lpf(7000).gain(.32),
).during("0-15.5 16-31.5 40-47.5 48-63.5");

// Bass: the three sixteenths between the kicks, an octave pop every fourth
// bar. Under the theme it follows the roots.
const roll = (n, pop = n) => `[[~ ${n}!3]!3 [~ ${n} ${pop} ${n}]]`;
const bass = stack(
  note(`<${roll("f#1")}!3 ${roll("f#1", "f#2")}>`).during("0-32 40-48 56-64"),
  note(`<${roll("f#1")} ${roll("f#1", "f#2")} ${roll("e1")} ${roll("e1", "e2")}
    ${roll("g1")}!3 ${roll("g1", "g2")}>`).during("48-56"),
).sound("sawtooth").ftype("ladder").drive(.8).gate(.8)
  .adsr(.003, .09, .5, .03).hpf(36).lpf(open.exp(320, 540)).lpq(3).lpenv(2.6)
  .lpdecay(.07).velocity("[~ .85 .72 1]*4").gain(1.2).postgain(1.5)
  .duck(.25, .08);

// Acid: one resonant saw line; the accents push its filter further open.
// Riff a runs up the scale every fourth bar; riff b takes over at the drop.
const squelch = (p) => hall(p.scale("F#2:phrygian dominant").sound("sawtooth")
  .ftype("ladder").drive(1.4).gate(.62).adsr(.003, .1, .25, .04).hpf(140)
  .lpf(open.exp(260, 1500)).lpq(14).lpdecay(.09)
  .lpenv("[2.6 1.2 2 1.2 1.6 1.2 2.6 1.4]*2")
  .velocity("[1 .6 .85 .6 .7 .6 1 .65]*2").distort(.8, .16, "soft").gain(.42)
  .pan(.45).delay(.16).delaysync(3 / 16).delayfeedback(.45).room(.12));
const riffA = degree(`<[0 ~ 7 0 1 ~ 7 6 0 0 2 ~ 8 7 4 6]
  [0 ~ 7 0 1 ~ 7 6 0 0 9 ~ 8 7 5 4] [0 ~ 7 0 1 ~ 7 6 0 0 2 ~ 8 7 4 6]
  [0 ~ 7 0 1 ~ 7 6 7 8 9 ~ 11 9 8 7]>`);
const riffB = degree(`<[7 0 7 8 0 7 9 0 8 0 7 11 0 12 11 9]
  [7 0 7 8 0 7 9 0 11 0 9 8 0 7 6 4]>`);
const acid = squelch(stack(riffA.during("0-32 56-64"), riffB.during("40-48"),
  riffB.add(roots).during("48-56")));

// Pad: a drone on the fifth under the groove, chords in the break, and
// the same chords chopped into eighths under the theme.
const chords = note("<[f#3,a#3,c#4,f#4]!2 [e3,g3,b3,e4]!2 [g3,b3,d4,g4]!4>");
const pad = hall(stack(
  note("[f#2,c#3,f#3]").during("0-32 40-48 56-64").gain(.32),
  chords.during("32-40").gain(.4),
  chords.during("48-56").tremolosync(8).tremolodepth(.7).gain(.5),
).sound("supersaw").unison(5).detune(.2).spread(.9).adsr(.4, .5, .8, .9)
  .hpf(220).lpf(sine.slow(8).range(900, 2600)).phaser(.1, .5, 1100, 700)
  .chorus(.3).duck(.35, .16).room(.5));

// Drums: offbeat open hats from bar 4, sixteenths from 8, claps from 16.
const hats = stack(
  sound("[~ oh:1]*4").gate(.5).velocity(".9 .8 .95 .8").hpf(3000).gain(.8)
    .pan(.42).during("4-32 40-64"),
  sound("[hh hh:3 hh:2 hh:1?0.25]*4").velocity("[.8 .35 .6 .4]*4").hpf(4000)
    .gain(1.2).pan(.6).during("8-31.5 36-39 44-62"),
).bus(3).room(.1).roomsize(.8);
const clap = stack(
  sound("~ cp ~ <cp cp [cp ~ ~ cp:1] cp>").gain(.3),
  sound("~ sd:1 ~ sd:1").hpf(300).gain(.13),
).shape(.15).bus(3).room(.25).roomsize(.8).during("16-31.5 40-63");
const toms = sound("<lt mt lt ht>(<3 5>,16,<2 0>)").hpf(90).lpf(4200)
  .velocity(".9 .6 .8 .65 .75").pan("<.25 .75>").gain(.22).bus(3).room(.35)
  .roomsize(.8).during("16-32 44-56");

// Spiral: sixteenths up and down the scale, into a dotted-eighth echo.
// It opens with the filter and moves with the roots under the theme.
const turn = degree(`<[0 4 7 8 7 4 2 4 5 4 2 1 2 4 0 1]
  [0 4 7 8 7 4 2 4 5 4 9 8 7 5 4 2] [0 4 7 8 7 4 2 4 5 4 2 1 2 4 0 1]
  [7 8 7 4 5 4 2 4 1 2 4 5 7 8 9 11]>`);
const spiral = hall(stack(turn.during("8-32 44-48 56-63"),
  turn.add(roots).during("48-56")).scale("F#4:phrygian dominant")
  .sound("sawtooth").unison(2).detune(.1).spread(1).ftype("ladder").gate(.7)
  .adsr(.002, .11, .12, .08).hpf(350).lpf(open.exp(700, 3600)).lpq(6)
  .lpenv(2).lpdecay(.08)
  .velocity("[1 .6 .8 .6]*4").gain(1.1).pan(.36).delay(.3).delaysync(3 / 16)
  .delayfeedback(.45).room(.2));

// Blips: an FM bell on a 3+3+3+3+2+2 across the bar, echoing in quarters
// on a bus of its own.
const blips = hall(degree(`<[7@3 4@3 8@3 7@3 5@2 4@2]
  [7@3 4@3 9@3 8@3 7@2 11@2]>`).scale("F#4:phrygian dominant")
  .sound("triangle").fm(1.8).fmh(3).fmdecay(.12).adsr(.002, .25, 0, .25)
  .gate(.6).hpf(600).gain(.48).pan(".75 .3 .7 .25 .65 .35").delay(.4)
  .delaysync(1 / 4).delayfeedback(.5).room(.35).bus(2))
  .during("16-32 36-40 56-64");

// Theme: long notes over F#, E minor and G. A soft pulse sings it in the
// break, a supersaw carries it over the second peak.
const tune = note(`<[c#5@6 d5@2] [c#5@3 a#4@3 g4@2] [b4@6 g4@2]
  [e5@3 d5@3 b4@2] [d5@4 [e5 d5]@2 b4@2] [g5@6 f#5@2] [d5@3 e5@3 g5@2]
  [g5@3 b5@5]>`);
const theme = hall(stack(
  tune.sound("pulse").pw(.3).adsr(.05, .3, .7, .4).vib(5.5, .15).hpf(350)
    .lpf(2600).gain(.4).during("32-40"),
  tune.sound("supersaw").unison(5).detune(.16).spread(.8)
    .adsr(.01, .25, .7, .3).vib(5.5, .1).hpf(400).lpf(5200).lpenv(1.2)
    .gain(.6).duck(.3, .14).during("48-56"),
).pan(.52).delay(.3).delaysync(3 / 16).delayfeedback(.45).room(.4));

// Transitions: noise that rises for two bars into each section, a snare
// roll out of the break, a crash where the kick comes back, a gong.
const lift = stack(
  sound("white*16").hpf(saw.slow(2).exp(500, 6000)).lpq(4)
    .lpf(saw.slow(2).exp(1500, 12000)).velocity(saw.slow(2).range(.1, 1))
    .gain(.6).during("14-16 30-32 38-40 46-48"),
  sound("sd:1*2 sd:1*2 sd:1*4 sd:1*8").hpf(saw.range(200, 900))
    .velocity(saw.range(.3, 1)).gain(.36).during("39-40"),
  sound("crash").hpf(500).gain(.6).during("0-1 16-17 40-41 48-49"),
  sound("gong").hpf(120).gain(.4).during("32-33"),
).bus(3).room(.3).roomsize(.8);

export default song({ title: "Sonnwend", bpm: 145, bars: 64, seed: 21,
  master }, {
  pad,
  acid,
  0.25: { kick, bass },
  0.4: { hats, clap, toms, lift },
  0.55: { spiral, blips, theme },
});
