// Seeds clearly labelled FICTIONAL sample data into an empty database.
// Runs on every start (see package.json "start"), but only inserts data once:
// after the first run it records a flag in AppMeta and never seeds again,
// so deleting the sample data later will not bring it back.
// Set SEED_SAMPLE_DATA=false on Railway to skip sample data entirely.

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const FLAG = "sampleDataSeeded";

function dayOffset(days) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

async function main() {
  if (process.env.SEED_SAMPLE_DATA === "false") {
    console.log("[seed] SEED_SAMPLE_DATA=false – sample data skipped.");
    return;
  }

  const flag = await prisma.appMeta.findUnique({ where: { key: FLAG } });
  if (flag) {
    console.log("[seed] Sample data was already handled earlier – skipping.");
    return;
  }

  const existing =
    (await prisma.song.count()) +
    (await prisma.rehearsal.count()) +
    (await prisma.task.count()) +
    (await prisma.member.count());

  if (existing > 0) {
    console.log("[seed] Database already has data – no sample data added.");
    await prisma.appMeta.create({ data: { key: FLAG, value: "skipped" } });
    return;
  }

  await prisma.$transaction(async (tx) => {
    const [kati, mart, liis] = await Promise.all(
      ["Kati (näidis)", "Mart (näidis)", "Liis (näidis)"].map((name) =>
        tx.member.create({ data: { name } }),
      ),
    );

    const udune = await tx.song.create({
      data: {
        title: "Udune rand (näidislugu)",
        bpm: 92,
        tuning: "Drop D",
        status: "IN_PROGRESS",
        demoUrl: "https://example.com/naidis-demo-udune-rand",
        demoNote: "Väljamõeldud näidislink – refrään algab 1:12",
      },
    });
    const pohjatuul = await tx.song.create({
      data: {
        title: "Põhjatuul (näidislugu)",
        bpm: 128,
        tuning: "E standard",
        status: "READY",
      },
    });
    const klaas = await tx.song.create({
      data: {
        title: "Klaasist linn (näidislugu)",
        status: "IDEA",
        demoUrl: "https://example.com/naidis-idee-klaasist-linn",
        demoNote: "Väljamõeldud näidislink – telefonisalvestus, riff 0:30",
      },
    });

    const past = await tx.rehearsal.create({
      data: {
        date: dayOffset(-7),
        notes: "Näidisproov: keskendusime üleminekutele.",
        songs: {
          create: [
            { songId: udune.id, position: 0, focus: "Salmi ja refrääni üleminek" },
            { songId: pohjatuul.id, position: 1, focus: "Läbimäng algusest lõpuni" },
          ],
        },
      },
    });

    const next = await tx.rehearsal.create({
      data: {
        date: dayOffset(5),
        songs: {
          create: [
            { songId: udune.id, position: 0, focus: "Sild ja lõpp" },
            { songId: klaas.id, position: 1, focus: "Põhiriffi struktuur" },
          ],
        },
      },
    });

    await tx.songNote.createMany({
      data: [
        {
          songId: udune.id,
          rehearsalId: past.id,
          text: "Näidismärkus: üleminek salmilt refräänile kiirustab, trummid ja bass peavad kokku leppima.",
        },
        {
          songId: pohjatuul.id,
          rehearsalId: past.id,
          text: "Näidismärkus: läbimäng sujus, lõpuakord võiks kauem kõlada.",
        },
      ],
    });

    const silD = await tx.practiceIssue.create({
      data: {
        songId: udune.id,
        title: "Sild: harmooniavokaal ei istu",
        details: "Näidisprobleem – teise hääle noot 2. taktis.",
      },
    });
    await tx.practiceIssue.create({
      data: {
        songId: udune.id,
        title: "Lõpu rütmimuster",
        details: "Näidisprobleem – kitarr ja trummid lõpetavad eri ajal.",
      },
    });
    await tx.practiceIssue.create({
      data: {
        songId: pohjatuul.id,
        title: "Intro tempo",
        resolved: true,
        resolvedAt: dayOffset(-7),
      },
    });

    await tx.rehearsalIssue.create({ data: { rehearsalId: next.id, issueId: silD.id } });

    await tx.task.createMany({
      data: [
        {
          description: "Näidisülesanne: kirjuta sillale harmooniavokaali noodid",
          assigneeId: liis.id,
          songId: udune.id,
          targetRehearsalId: next.id,
        },
        {
          description: "Näidisülesanne: too proovi varukeeled",
          assigneeId: mart.id,
          targetRehearsalId: next.id,
        },
        {
          description: "Näidisülesanne: salvesta põhiriff telefoniga",
          assigneeId: kati.id,
          songId: klaas.id,
        },
        {
          description: "Näidisülesanne: uuenda setlisti",
          assigneeId: kati.id,
          done: true,
          doneAt: dayOffset(-6),
        },
      ],
    });

    await tx.appMeta.create({ data: { key: FLAG, value: "seeded" } });
  });

  console.log("[seed] Fictional sample data added.");
}

main()
  .catch((err) => {
    // Never block the app from starting because of sample data.
    console.error("[seed] Sample data could not be added:", err);
  })
  .finally(() => prisma.$disconnect());
