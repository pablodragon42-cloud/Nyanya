#!/usr/bin/env python3
"""Собирает PRODUCTION_PLAN.md и shotlist.csv из shots.yaml + plan_template.md + timeline.py."""
import csv, os, sys
import yaml
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import timeline as T

def sec(tc):
    m, s = tc.split(":"); return int(m) * 60 + float(s)
def fmt(x): return T.fmt(x)

def load():
    with open(os.path.join(HERE, "shots.yaml"), encoding="utf-8") as f:
        return yaml.safe_load(f)

def check(data):
    """Кадры идут встык, укладываются в 3–7 с (±0.1), сцены стыкуются."""
    prev = 0.0; problems = []
    for sc in data["scenes"]:
        if abs(sec(sc["tc"][0]) - prev) > 1e-6: problems.append(f"сцена {sc['n']}: начало {sc['tc'][0]} != {fmt(prev)}")
        for sh in sc["shots"]:
            a, b = map(sec, sh["tc"])
            if abs(a - prev) > 1e-6: problems.append(f"кадр {sh['id']}: начало {sh['tc'][0]} != {fmt(prev)}")
            if not (2.95 <= b - a <= 7.05) and sh["id"] != "6.6": problems.append(f"кадр {sh['id']}: длительность {b-a:.1f} с")
            prev = b
        if abs(sec(sc["tc"][1]) - prev) > 1e-6: problems.append(f"сцена {sc['n']}: конец {sc['tc'][1]} != {fmt(prev)}")
    clips, total = T.build()
    if abs(prev - total) > 0.05: problems.append(f"конец последнего кадра {fmt(prev)} != длительность мастера {fmt(total)}")
    return problems

def full_image(p, data): return p.strip() + ", " + data["style"].strip()
def full_anim(p, data): return p.strip() + " " + data["anim_tail"].strip()

def timeline_table(data):
    rows = ["| Сцена | Таймкод | Длит. | Кадры | Клипы озвучки |", "|---|---|---|---|---|"]
    for sc in data["scenes"]:
        a, b = map(sec, sc["tc"]); ids = [s["id"] for s in sc["shots"]]
        rows.append(f"| {sc['n']}. {sc['title']} | {sc['tc'][0]}–{sc['tc'][1]} | {b-a:.1f} с | {ids[0]}–{ids[-1]} ({len(ids)}) | {sc['vo_clips']} |")
    clips, total = T.build()
    rows.append(f"| **Итого** | 00:00.0–{fmt(total)} | {total:.1f} с | {sum(len(s['shots']) for s in data['scenes'])} | C01–C17 |")
    return "\n".join(rows)

def vo_table():
    clips, total = T.build()
    rows = ["| Клип | Сцена | Исходный MP3 (с) | Мастер-таймлайн | Пауза перед | Зачем пауза |", "|---|---|---|---|---|---|"]
    for cid, scn, a, b, g, ms, me in clips:
        rows.append(f"| {cid} | {scn} | {a:.2f}–{b:.2f} | {fmt(ms)}–{fmt(me)} | {g:.1f} с | {T.GAP_WHY.get(cid,'')} |")
    rows.append(f"| финал | 6 | — | {fmt(clips[-1][6])}–{fmt(total)} | {T.TAIL:.1f} с | вопрос на экране 3 с + затемнение 1 с + титр канала 8 с |")
    return "\n".join(rows)

def scenes_md(data):
    out = []
    for sc in data["scenes"]:
        a, b = map(sec, sc["tc"]); ids = [s["id"] for s in sc["shots"]]
        out.append(f"## Сцена {sc['n']}. {sc['title']}\n")
        out.append(f"`{sc['tc'][0]}–{sc['tc'][1]}` · {b-a:.1f} с · кадры {ids[0]}–{ids[-1]} · озвучка {sc['vo_clips']}\n")
        out.append(f"- **Задача сцены.** {sc['goal'].strip()}")
        out.append(f"- **Музыка.** {sc['music'].strip()}")
        out.append(f"- **Атмосфера (ambience).** {sc['ambience'].strip()}")
        out.append(f"- **Тишина и паузы.** {sc['silence'].strip()}\n")
        for sh in sc["shots"]:
            x, y = map(sec, sh["tc"])
            out.append(f"### Кадр {sh['id']} · {sh['tc'][0]}–{sh['tc'][1]} · {y-x:.1f} с\n")
            out.append(f"**Озвучка:** {sh['vo'].strip()}\n")
            out.append(f"**На экране:** {sh['screen'].strip()}\n")
            out.append(f"**Камера:** {sh['camera'].strip()}\n")
            if sh.get("cards"):
                out.append("**Карточки и надписи:**\n")
                out += [f"- {c.strip()}" for c in sh["cards"]]
                out.append("")
            else:
                out.append("**Карточки и надписи:** нет, кадр чистый.\n")
            out.append(f"**Звук:** {sh['sfx'].strip()}\n")
            out.append(f"**Переход:** {sh['transition'].strip()}\n")
            out.append("**Промпт изображения, стартовый кадр (EN):**\n")
            out.append("```text\n" + full_image(sh["image"], data) + "\n```\n")
            if sh.get("image_end"):
                out.append("**Промпт изображения, финальный кадр (EN, для режима start/end frame):**\n")
                out.append("```text\n" + full_image(sh["image_end"], data) + "\n```\n")
            out.append("**Промпт анимации (EN):**\n")
            out.append("```text\n" + full_anim(sh["anim"], data) + "\n```\n")
            if sh.get("note"):
                out.append(f"**Как сделать:** {sh['note'].strip()}\n")
            out.append("---\n")
    return "\n".join(out)

def write_csv(data, path):
    cols = ["shot_id", "scene", "tc_in", "tc_out", "duration_s", "vo_text_ru", "screen_ru", "camera_ru", "cards_ru",
            "sound_ru", "transition_ru", "image_prompt_en", "image_end_prompt_en", "negative_prompt_en",
            "animation_prompt_en", "how_to_ru"]
    with open(path, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f); w.writerow(cols)
        for sc in data["scenes"]:
            for sh in sc["shots"]:
                x, y = map(sec, sh["tc"])
                w.writerow([sh["id"], f"{sc['n']}. {sc['title']}", sh["tc"][0], sh["tc"][1], f"{y-x:.1f}",
                            sh["vo"].strip(), sh["screen"].strip(), sh["camera"].strip(),
                            "\n".join(c.strip() for c in sh.get("cards") or []), sh["sfx"].strip(),
                            sh["transition"].strip(), full_image(sh["image"], data),
                            full_image(sh["image_end"], data) if sh.get("image_end") else "",
                            data["negative"].strip(), full_anim(sh["anim"], data), (sh.get("note") or "").strip()])

def main():
    data = load()
    problems = check(data)
    if problems:
        print("ПРОБЛЕМЫ ТАЙМЛАЙНА:\n  " + "\n  ".join(problems)); sys.exit(1)
    with open(os.path.join(HERE, "plan_template.md"), encoding="utf-8") as f:
        md = f.read()
    md = (md.replace("<!--TIMELINE-->", timeline_table(data)).replace("<!--VO_CUTS-->", vo_table())
            .replace("<!--SCENES-->", scenes_md(data)).replace("{STYLE}", data["style"].strip())
            .replace("{NEGATIVE}", data["negative"].strip()).replace("{ANIM_TAIL}", data["anim_tail"].strip()))
    with open(os.path.join(ROOT, "PRODUCTION_PLAN.md"), "w", encoding="utf-8") as f:
        f.write(md)
    write_csv(data, os.path.join(ROOT, "shotlist.csv"))
    n = sum(len(s["shots"]) for s in data["scenes"])
    print(f"OK: {n} кадров, PRODUCTION_PLAN.md ({md.count(chr(10))} строк) и shotlist.csv")

if __name__ == "__main__":
    main()
