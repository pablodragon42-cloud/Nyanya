// =============================================================
//  Выдвижной ящик под парту для iPhone 13
//  Принтер: Bambu Lab A1 mini (стол 180x180x180) — всё влезает,
//  печать БЕЗ поддержек.
//
//  Две детали:
//   1) КОРПУС  — клеится верхней пластиной под парту
//                (двусторонний скотч 3M VHB / «автомобильный»).
//   2) ЯЩИК    — вставляется спереди, выдвигается на ~86 мм.
//
//  Защёлки: задние куски боковых стенок ящика отрезаны от дна и
//  пружинят ВБОК. На них стоят стойки. В корпусе на боковых стенках:
//   - спереди УПОР: ящик не вылетает при выдвижении;
//   - сзади маленький БУГОРОК: ящик с щелчком фиксируется закрытым
//     и не отскакивает, если его резко задвинуть.
//
//  Вынуть ящик совсем: выдвинуть до упора, просунуть пальцы по бокам
//  над ящиком, прижать обе стойки внутрь и вытянуть.
//
//  Оси: X — вдоль края парты, Y — вглубь парты (0 = передний край),
//       Z — вверх (0 = низ корпуса).
// =============================================================

/* [Что выводить] */
part = "assembly"; // [print_housing, print_tray, assembly, assembly_open, assembly_section]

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
rear_len = 34;   // хвост ящика за карманом = длина пружинной балки
beam_slot = 3;   // прорезь, отделяющая балку от дна
post_l   = 6;    // длина стойки-защёлки
stop_in  = 2.0;  // насколько упор заходит на стойку (нужен прогиб балки)
detent_in = 0.6; // насколько бугорок-фиксатор заходит на стойку
blk_w    = 8;    // блоки против опрокидывания
blk_l    = 10;
lead_in  = 1.5;  // скос на входе корпуса

$fn = 48;

// ---------- производные размеры ----------
Wt = pocket_l + 2*wall;                      // ширина ящика
Lt = 2*wall + pocket_w + rear_len;           // длина ящика
zb = rail_in + rail_h0 + gap*sqrt(2) - clr - ch; // низ ящика в корпусе
zf = zb + floor_t;                           // дно кармана
tw = floor_t + tray_wall_h;                  // высота бортов ящика
z_top = zf + phone_t + 1.5;                  // низ верхней пластины
Hh = z_top + top_t;                          // высота корпуса
Wh = Wt + 2*clr + 2*wall;                    // ширина корпуса
Dh = Lt + 1 + wall;                          // глубина корпуса
y_b = 2*wall + pocket_w;                     // корень пружинной балки
travel = 2*wall + pocket_w + 1;              // ход ящика
stop_y = (Lt - post_l) - travel;             // задняя грань упора (корпус)
det_y  = (Lt - post_l) - 0.3;                // задний край бугорка (корпус)
z_lock = zb + tw + 1;                        // низ упоров (выше бортов ящика)

echo(str("КОРПУС: ", Wh, " x ", Dh, " x ", Hh, " мм"));
echo(str("ЯЩИК:   ", Wt, " x ", Lt, " мм, ход ", travel, " мм"));
assert(Wh <= 180 && Dh <= 180, "Корпус не влезает на стол A1 mini");
assert(rail_in <= clr + ch, "Направляющая заходит под плоское дно");
assert(beam_slot > stop_in + 0.3, "Прорезь у'же нужного прогиба балки");
assert(z_lock < z_top - 3, "Мало места под упоры");

// ---------- корпус ----------
module rail_profile() {
    polygon([[0, 0], [wall + rail_in, 0], [wall + rail_in, rail_h0],
             [wall, rail_h0 + rail_in], [0, rail_h0 + rail_in]]);
}

// выступы на левой стенке корпуса (правая — зеркально)
module wall_bumps() {
    sp = clr + stop_in;     // вылет упора от стенки
    dp = clr + detent_in;   // вылет бугорка от стенки
    translate([0, 0, z_lock]) linear_extrude(z_top - z_lock + 0.01) {
        // упор: спереди скос 45° (для вставки), сзади плоский (держит)
        polygon([[wall - 0.01, stop_y - 6], [wall + sp, stop_y - 6 + sp],
                 [wall + sp, stop_y], [wall - 0.01, stop_y]]);
        // бугорок-фиксатор: пологий с обеих сторон (щёлк туда-обратно)
        polygon([[wall - 0.01, det_y - 5], [wall + dp, det_y - 2.5],
                 [wall - 0.01, det_y]]);
    }
}

module housing() {
    difference() {
        union() {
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
            // упоры и фиксаторы на обеих стенках
            wall_bumps();
            translate([Wh, 0, 0]) mirror([1, 0, 0]) wall_bumps();
        }
        // скос на входе под пластиной — телефон не цепляется при «засунуть»
        translate([Wh / 2, 0, z_top]) rotate([45, 0, 0])
            cube([Wh + 2, lead_in * sqrt(2), lead_in * sqrt(2)], center = true);
    }
}

// ---------- ящик ----------
module tray_prism(h) {
    // поперечное сечение с фасками снизу, вытянутое на всю длину
    translate([0, Lt, 0]) rotate([90, 0, 0]) linear_extrude(Lt)
        polygon([[ch, 0], [Wt - ch, 0], [Wt, ch], [Wt, h], [0, h], [0, ch]]);
}

// стойка-защёлка на левой балке (правая — зеркально)
module latch_post() {
    z1 = z_top - 1 - zb;  // верх стойки — 1 мм до пластины
    translate([0, 0, tw - 0.01]) linear_extrude(z1 - tw + 0.01)
        polygon([[0, Lt - post_l], [wall, Lt - post_l], [wall, Lt],
                 [0, Lt - wall]]);   // скос сзади-снаружи — для вставки
}

module tray() {
    cx = Wt / 2;
    difference() {
        union() {
            difference() {
                tray_prism(tw);
                // карман под телефон
                translate([wall, wall, floor_t]) cube([pocket_l, pocket_w, 100]);
                // хвост (между перегородкой и задней стенкой)
                translate([wall, y_b, floor_t]) cube([Wt - 2*wall, rear_len - wall, 100]);
                // отверстие под палец спереди (тянуть ящик снизу)
                hull() for (dx = [-9, 9])
                    translate([cx + dx, wall + 12, -1]) cylinder(d = 14, h = floor_t + 2);
            }
            // блоки против опрокидывания при выдвижении
            for (x = [wall + beam_slot + 1, Wt - wall - beam_slot - 1 - blk_w])
                translate([x, Lt - blk_l, 0]) cube([blk_w, blk_l, z_top - 0.8 - zb]);
            // стойки-защёлки
            latch_post();
            translate([Wt, 0, 0]) mirror([1, 0, 0]) latch_post();
        }
        // прорези: задние куски боковых стенок становятся пружинными балками
        for (x = [wall, Wt - wall - beam_slot])
            translate([x, y_b, -1]) cube([beam_slot, rear_len + 1, 100]);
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
} else if (part == "assembly_section") {
    // корпус без верхней пластины — видно защёлки
    t = travel;
    color("#4a90d9") difference() { housing(); translate([-1, -1, z_top]) cube([Wh + 2, Dh + 2, 50]); }
    color("#f5a623") placed_tray(t);
    translate([0, -t, 0]) phone_dummy();
}
