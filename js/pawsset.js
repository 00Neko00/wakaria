// The kampung home as the game knows it: where things stand and how high the floor is. The pictures of it are in pawpic_home, pawpic_lane and pawpic_vet.
const PLACE = (() => { const F = .36, X0 = -4.6, XW = -1.6, X1 = 1.0, ZB = -1.55, ZF = 1.0, BED = [-4.02, F + .045, -.62], FOOD = [-2.12, F, .26], WATER = [-2.10, F, .60], POST = [-.72, F, -.98], TUB = [2.62, 0, -.62], VX = -14, VT = .83;
  return { F, X0, XW, X1, ZB, ZF, BED, FOOD, WATER, POST, TUB, VX, VT, LANE: 21.8, VIEW: { home: [-4.45, 5.45, -.28, 1.60], lane: [7.0, 22.4, -.30, 1.30], vet: [VX - 1.5, VX + 1.5, .5, 1.9] },
    gy: (x, z) => x < -10 ? VT : x < X1 + .01 ? F : x < 1.30 ? .24 : x < 1.61 ? .12 : 0,
    OB: [[BED[0], BED[2], .30], [FOOD[0], FOOD[2], .10], [WATER[0], WATER[2], .10], [-2.05, ZB + .24, .42], [POST[0], POST[2], .16], [.62, -1.18, .16], [.24, -1.24, .14], [TUB[0], TUB[2], .36], [3.42, -.98, .28], [XW, -1.15, .45], [XW, .85, .22], [4.55, -1.25, .30], [-3.45, -1.14, .36]] }; })();
