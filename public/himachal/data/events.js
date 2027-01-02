// THE DATA. Edit this file and reload the page: rows, marks and labels all follow.
// ring_km is how loose the location is, not the size of the avalanche.
window.DATA = {
  asOf: "31 Dec 2026, 01:57 IST",
  status: "The search at Pindi Nala found no trace of the five missing workers on 30 December and was due to resume on the 31st.",
  sources: {
    T: { name: "The Tribune", url: "https://www.tribuneindia.com/news/himachal/chamba-avalanche-no-trace-of-five-missing-labourers-ndrf-joins-search/" },
    W: { name: "The Week", url: "https://www.theweek.in/news/india/2026/12/30/avalanches-strike-himachal-pradesh-uttarakhand-five-buried-in-chamba-after-heavy-snow.html" },
    E: { name: "ETV Bharat", url: "https://www.etvbharat.com/en/state/himachal-pradesh-avalanche-many-workers-feared-trapped-under-snow-in-chamba-enn26122904644" },
    N: { name: "The News Himachal", url: "https://thenewshimachal.com/2026/12/snowfall-turns-deadly-in-himachal-two-killed-in-kinnaur-avalanche-traps-feared-in-chamba-tourists-stranded-near-atal-tunnel/" },
    H: { name: "The Hans India", url: "https://www.thehansindia.com/news/national/avalanches-hit-himachal-pradesh-uttarakhand-amid-heavy-snowfall-hundreds-of-roads-closed-schools-shut-1157513" },
    D: { name: "DNA", url: "https://www.dnaindia.com/india/report-after-kashmir-severe-avalanche-hits-himachal-uttarakhand-roads-closed-tourists-stranded-red-warning-issued-3226184" },
    L: { name: "ETV Bharat live blog", url: "https://www.etvbharat.com/hi/state/live-blog--himachal-weather-live-update-shimla-kullu-manali-lauhal-spiti-kinnaur-heavy-snowfall-in-himachal-hps26122901991" },
    M: { name: "ETV Bharat, Malling", url: "https://www.etvbharat.com/hi/state/kinnaur-maling-nala-car-accident-two-dead-black-ice-nh5-traffic-jam-hps26122900398" },
    V: { name: "The Morning Voice", url: "https://tmv.in/article/himachal-snowfall-turns-dangerous-five-missing-339-roads-shut-and-red-alert-issued" }
  },
  events: [
    { id: "A", place: "Pindi Nala", where: ["Khajua", "Churah", "Chamba"],
      people: ["5 missing", "1 escaped", "no deaths confirmed"], count: "5",
      time: ["Tuesday", "about 10:00"], day: "29 Dec",
      lat: 32.8361, lon: 76.2470, ring_km: 7, placed: "at Khajwa village", sources: ["T", "W", "E", "N"] },
    { id: "B", place: "Sechu Nala", where: ["Chask road", "Pangi", "Chamba"],
      people: ["no one on road", "road blocked"], count: "0",
      time: ["Monday", "evening"], day: "28 Dec",
      lat: 32.9627, lon: 76.5733, ring_km: 7, placed: "at Chasak hamlet", sources: ["N", "L"] },
    { id: "C", place: "Atal Tunnel", where: ["Dhundi side", "Manali", "Kullu"],
      people: ["no deaths", "1 vehicle hit", "road blocked"], count: "0",
      time: ["Tuesday", "hour not given"], day: "29 Dec",
      lat: 32.3632, lon: 77.1331, ring_km: 7, placed: "at south portal", sources: ["E", "L"] },
    { id: "D", place: "Key Gate", where: ["Kibber\u2013Kaza rd", "Spiti", "Lahaul-Spiti"],
      people: ["no casualties", "about 20 vehicles", "freed by police"], count: "0",
      time: ["reported Wed", "hour not given"], day: "30 Dec",
      lat: 32.2973, lon: 78.0118, ring_km: 5, placed: "at the monastery", sources: ["H", "D"] }
  ],
  // Smaller places hit by the snow, not by an avalanche. "to" makes it a closed road between two points.
  small: [
    { id: "1", place: "Malling Nala", people: "2 dead, 2 injured", what: "SUV slid off an icy road", time: "28 Dec, evening", lat: 31.8814, lon: 78.6270, ring_km: 8, sources: ["M"], dx: 16, dy: -30 },
    { id: "2", place: "Nako", people: "30\u201340 tempo travellers", what: "stuck, village hall opened", time: "28\u201329 Dec", lat: 31.8814, lon: 78.6270, ring_km: 2, sources: ["L"], dx: 16, dy: -8 },
    { id: "3", place: "Bairagarh", people: "about 30 tourists", what: "stuck, road since cleared", time: "by 29 Dec", lat: 32.9200, lon: 76.1980, ring_km: 12, sources: ["N"], dx: -28, dy: -26 },
    { id: "4", place: "Atal Tunnel, Sissu side", people: "15\u201320 vehicles", what: "moved to safety by police", time: "by 29 Dec", lat: 32.4401, lon: 77.1646, ring_km: 4, sources: ["N"], dx: 6, dy: -48 },
    { id: "5", place: "Solang Nala", people: "tourist vehicles", what: "held back, road ahead blocked", time: "29 Dec", lat: 32.3161, lon: 77.1566, ring_km: 3, sources: ["L"], dx: -34, dy: 2 },
    { id: "6", place: "Rohtang Pass \u2013 Darcha", people: "", what: "highway closed", time: "31 Dec", lat: 32.3710, lon: 77.2463, to: [32.6741, 77.2159], sources: ["V"], dx: 12, dy: -14 },
    { id: "7", place: "Losar \u2013 Gramphoo", people: "", what: "highway closed", time: "31 Dec", lat: 32.4382, lon: 77.7501, to: [32.3938, 77.2594], sources: ["V"], dx: 6, dy: -22 },
    { id: "8", place: "Spillow \u2013 Samdo", people: "", what: "highway closed", time: "31 Dec", lat: 31.6584, lon: 78.4419, to: [32.0525, 78.6062], sources: ["V"], dx: -24, dy: -8 },
    { id: "9", place: "Khanag \u2013 Shoja", people: "", what: "highway closed", time: "31 Dec", lat: 31.5191, lon: 77.4005, to: [31.5645, 77.3712], sources: ["V"], dx: 8, dy: -8 }
  ],
  towns: [
    { name: "Chamba", lat: 32.5534, lon: 76.1258 }, { name: "Keylong", lat: 32.5718, lon: 77.0281, left: 53 },
    { name: "Manali", lat: 32.2455, lon: 77.1873 }, { name: "Kaza", lat: 32.2244, lon: 78.0723 },
    { name: "Dharamshala", lat: 32.2143, lon: 76.3197 }, { name: "Shimla", lat: 31.1040, lon: 77.1708 },
    { name: "Reckong Peo", lat: 31.5421, lon: 78.2708, left: 74 }
  ]
};
