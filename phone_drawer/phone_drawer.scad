// =============================================================
//  Выдвижной ящик под парту для iPhone 13
//  Принтер: Bambu Lab A1 mini (стол 180x180x180) — всё влезает,
//  печать БЕЗ поддержек.
//
//  Две детали:
//   1) КОРПУС  — клеится верхней пластиной под парту
//                (двусторонний скотч 3M VHB / «автомобильный»).
//   2) ЯЩИК    — вставляется спереди, выдвигается на ~86 мм,
//                пружинный язычок с упором не даёт ему выпасть.
//
//  Как вынуть ящик совсем: выдвинуть до упора, просунуть палец
//  (или ручку) сверху над задней частью ящика и нажать язычок вниз.
//
//  Оси: X — вдоль края парты, Y — вглубь парты (0 = передний край),
//       Z — вверх (0 = низ корпуса).
// =============================================================

/* [Что выводить] */
part = "assembly"; // [print_housing, print_tray, assembly, assembly_open, clash_closed, clash_open, clash_overpull]

/* [Телефон] */
pocket_l = 154;  // длина кармана вдоль парты. iPhone 13 = 146.7, в чехле ~151
pocket_w = 80;   // глубина кармана.          iPhone 13 = 71.5,  в чехле ~77
phone_t  = 13;   // макс. толщина с камерой/чехлом. iPhone 13 = 7.65 (+~2.5 камера)

/* [Конструкция] */
wall     = 2.4;  // стенки
floor_t  = 2.4;  // дно ящика
top_t    = 3;    // верхняя (клеевая) пластина корпуса
clr      = 0.5;  // боковой зазор ящик/корпус
gap      = 0.3;  // зазор на направляющих (по нормали)
ch       = 3;    // фаска низа ящика 45° (едет по направляющим)
rail_in  = 3.2;  // насколько направляющие заходят под ящик
rail_h0  = 2;    // толщина направляющей у кромки
tray_wall_h = 6; // высота бортика ящика над дном
rear_len = 34;   // хвост ящика за карманом (опора + защёлка)
ridge_h  = 3.5;  // насколько упор свисает с верхней пластины
ridge_wid = 20;  // ширина упора
tongue_l = 26;   // пружинный язычок
tongue_w = 14;
tongue_t = 1.8;
slot     = 1.5;  // прорезь вокруг язычка
post_w   = 10;   // стойка-защёлка на язычке
post_l   = 6;
blk_w    = 8;    // блоки против опрокидывания (сзади по бокам)
blk_l    = 10;

$fn = 48;

// ---------- производные размеры ----------
Wt = pocket_l + 2*wall;                      // ширина ящика
Lt = 2*wall + pocket_w + rear_len;           // длина ящика
zb = rail_in + rail_h0 + gap*sqrt(2) - clr - ch; // низ ящика в корпусе
zf = zb + floor_t;                           // дно кармана
zr = zf + phone_t + 1;                       // низ упора (телефон проходит под ним)
z_top = zr + ridge_h;                        // низ верхней пластины
Hh = z_top + top_t;                          // высота корпуса
Wh = Wt + 2*clr + 2*wall;                    // ширина корпуса
Dh = Lt + 1 + wall;                          // глубина корпуса
y_root = 2*wall + pocket_w + 3;              // корень язычка (в коорд. ящика)
y_free = y_root + tongue_l;                  // свободный конец язычка
travel = 2*wall + pocket_w + 1;              // ход ящика
ridge_y = (y_free - post_l) - travel;        // задняя грань упора (в коорд. корпуса)

echo(str("КОРПУС: ", Wh, " x ", Dh, " x ", Hh, " мм"));
echo(str("ЯЩИК:   ", Wt, " x ", Lt, " мм, ход ", travel, " мм"));
assert(Wh <= 180 && Dh <= 180, "Корпус не влезает на стол A1 mini");
assert(rail_in <= clr + ch, "Направляющая заходит под плоское дно");
assert(y_free + slot < Lt - wall, "Язычок не влезает в хвост ящика");

// ---------- корпус ----------
module rail_profile() {
    polygon([[0, 0], [wall + rail_in, 0], [wall + rail_in, rail_h0],
             [wall, rail_h0 + rail_in], [0, rail_h0 + rail_in]]);
}

module housing() {
    // верхняя пластина
    translate([0, 0, z_top]) cube([Wh, Dh, top_t]);
    // боковые стенки
    cube([wall, Dh, Hh]);
    translate([Wh - wall, 0, 0]) cube([wall, Dh, Hh]);
    // задняя стенка
    translate([0, Dh - wall, 0]) cube([Wh, wall, Hh]);
    // направляющие со скосом 45°
    translate([0, Dh, 0]) rotate([90, 0, 0]) linear_extrude(Dh) rail_profile();
    translate([Wh, Dh, 0]) mirror([1, 0, 0]) rotate([90, 0, 0])
        linear_extrude(Dh) rail_profile();
    // упор, свисающий с пластины (передняя грань скошена для вставки)
    translate([Wh/2 - ridge_wid/2, 0, 0]) rotate([90, 0, 90])
        linear_extrude(ridge_wid)
            polygon([[ridge_y, z_top + 0.01], [ridge_y, zr],
                     [ridge_y - 1.5, zr], [ridge_y - 1.5 - ridge_h, z_top + 0.01]]);
}

// ---------- ящик ----------
module tray_prism(h) {
    // поперечное сечение с фасками снизу, вытянутое на всю длину
    translate([0, Lt, 0]) rotate([90, 0, 0]) linear_extrude(Lt)
        polygon([[ch, 0], [Wt - ch, 0], [Wt, ch], [Wt, h], [0, h], [0, ch]]);
}

module tray() {
    cx = Wt / 2;
    union() {
        difference() {
            tray_prism(floor_t + tray_wall_h);
            // карман под телефон
            translate([wall, wall, floor_t]) cube([pocket_l, pocket_w, 100]);
            // хвост (между перегородкой и задней стенкой)
            translate([wall, 2*wall + pocket_w, floor_t])
                cube([Wt - 2*wall, rear_len - wall, 100]);
            // отверстие под палец спереди (тянуть ящик снизу)
            hull() for (dx = [-9, 9])
                translate([cx + dx, wall + 12, -1]) cylinder(d = 14, h = floor_t + 2);
            // U-образная прорезь вокруг язычка
            for (sx = [-1, 1])
                translate([cx + sx*(tongue_w/2 + slot/2) - slot/2, y_root, -1])
                    cube([slot, tongue_l + slot, floor_t + 2]);
            translate([cx - tongue_w/2 - slot, y_free, -1])
                cube([tongue_w + 2*slot, slot, floor_t + 2]);
            // язычок тоньше дна — гнётся мягче
            translate([cx - tongue_w/2, y_root, tongue_t])
                cube([tongue_w, tongue_l, floor_t]);
        }
        // блоки против опрокидывания при выдвижении
        for (x = [0, Wt - blk_w])
            intersection() {
                tray_prism(z_top - 0.8 - zb);
                translate([x, Lt - blk_l, 0]) cube([blk_w, blk_l, 100]);
            }
        // стойка-защёлка: спереди вертикальная (упирается), сзади скос (вставка)
        z0 = tongue_t - 0.01;
        z1 = z_top - 1 - zb;
        translate([cx - post_w/2, 0, 0]) rotate([90, 0, 90]) linear_extrude(post_w)
            polygon([[y_free - post_l, z0], [y_free, z0], [y_free, z1 - 4],
                     [y_free - 4, z1], [y_free - post_l, z1]]);
    }
}

// телефон-болванка для превью
module phone_dummy() {
    color("#222") translate([wall + clr + wall + (pocket_l - 146.7)/2,
                             wall + (pocket_w - 71.5)/2, zf])
        cube([146.7, 71.5, 7.65]);
}

module placed_tray(t) {
    translate([wall + clr, -t, zb]) tray();
}

// ---------- вывод ----------
if (part == "print_housing") {
    // клеевой поверхностью на стол
    translate([Wh, 0, Hh]) rotate([0, 180, 0]) housing();
} else if (part == "print_tray") {
    tray();
} else if (part == "assembly" || part == "assembly_open") {
    t = part == "assembly" ? 0 : travel;
    color("#4a90d9", 0.55) housing();
    color("#f5a623") placed_tray(t);
    translate([0, -t, 0]) phone_dummy();
} else if (part == "clash_closed") {
    intersection() { housing(); placed_tray(0); }
} else if (part == "clash_open") {
    intersection() { housing(); placed_tray(travel - 0.05); }
} else if (part == "clash_overpull") {
    intersection() { housing(); placed_tray(travel + 1); }
}
