import { FRAME_CATALOG, PET_CATALOG, PROJECT_TYPES, YARN_WEIGHTS } from '../data/catalog';
import { getPhoto } from '../storage/idb';
import { formatDateKey } from '../storage/storage';
import { AppState, Project, WallFrame, YarnStashItem } from '../types/knitpet';

export function pluralEvenings(count: number): string {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod100 >= 11 && mod100 <= 14) return `${count} вечеров`;
  if (mod10 === 1) return `${count} вечер`;
  if (mod10 >= 2 && mod10 <= 4) return `${count} вечера`;
  return `${count} вечеров`;
}

export function getProjectSessionStats(project: Project, state: AppState) {
  const projSessions = state.sessions.filter((s) => s.projectId === project.id);
  const uniqueDays = new Set(projSessions.map((s) => formatDateKey(new Date(s.endedAt))));
  const totalMinutes = Math.round(
    projSessions.reduce((acc, s) => acc + s.durationMs, 0) / 60000
  );
  let evenings = uniqueDays.size;
  if (evenings === 0 && project.startDate && project.finishedDate) {
    const start = new Date(project.startDate).getTime();
    const end = new Date(project.finishedDate).getTime();
    evenings = Math.max(1, Math.round((end - start) / 86400000) + 1);
  }
  return { evenings, totalMinutes };
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currY = y;
  let lines = 0;

  for (let i = 0; i < words.length; i++) {
    const candidate = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines += 1;
      if (lines >= maxLines) {
        ctx.fillText(`${line}…`, x, currY);
        return currY + lineHeight;
      }
      ctx.fillText(line, x, currY);
      line = words[i];
      currY += lineHeight;
    } else {
      line = candidate;
    }
  }
  if (line) {
    ctx.fillText(line, x, currY);
    return currY + lineHeight;
  }
  return currY;
}

function triggerDownload(dataUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

export async function exportProjectPng(project: Project, state: AppState): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 1220;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const frameId: WallFrame = project.wallFrameId ?? state.pet.activeFrame;
  const frame = FRAME_CATALOG.find((f) => f.id === frameId) ?? FRAME_CATALOG[0];
  const { evenings, totalMinutes } = getProjectSessionStats(project, state);
  const petName = PET_CATALOG.find((p) => p.id === state.pet.species)?.name ?? 'Спутник';

  ctx.fillStyle = '#F7F6F3';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(42, 42, canvas.width - 84, canvas.height - 84);
  ctx.strokeStyle = frame.canvasStroke;
  ctx.lineWidth = frame.id === 'botanical' || frame.id === 'amber' ? 10 : 4;
  ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

  const photoData = project.coverPhotoId ? await getPhoto(project.coverPhotoId) : null;
  ctx.save();
  ctx.beginPath();
  ctx.rect(86, 86, 788, 520);
  ctx.clip();
  if (photoData) {
    const img = new Image();
    await new Promise<void>((res) => {
      img.onload = () => res();
      img.onerror = () => res();
      img.src = photoData;
    });
    const ratio = Math.max(788 / img.width, 520 / img.height);
    const w = img.width * ratio;
    const h = img.height * ratio;
    ctx.drawImage(img, 86 + (788 - w) / 2, 86 + (520 - h) / 2, w, h);
  } else {
    ctx.fillStyle = '#EAE6DC';
    ctx.fillRect(86, 86, 788, 520);
    ctx.strokeStyle = 'rgba(45,106,86,0.22)';
    ctx.lineWidth = 2.5;
    for (let x = 112; x < 860; x += 48) {
      for (let y = 112; y < 590; y += 48) {
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#2D6A56';
    ctx.font = '600 38px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(PROJECT_TYPES[project.type].label, 480, 355);
    ctx.fillStyle = '#5B6460';
    ctx.font = '400 22px system-ui, sans-serif';
    ctx.fillText('YarnMate · Паспорт изделия', 480, 398);
  }
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#1E2522';
  ctx.font = '600 44px Georgia, serif';
  let y = wrapText(ctx, project.name, 86, 676, 788, 52, 2);

  ctx.fillStyle = '#5B6460';
  ctx.font = '400 22px system-ui, sans-serif';
  const statusLabel =
    project.status === 'done'
      ? 'Готово'
      : project.status === 'paused'
        ? 'На паузе'
        : 'В работе';
  ctx.fillText(
    `${PROJECT_TYPES[project.type].label}  ·  ${statusLabel}  ·  Спицы ${project.needleSize} мм  ·  ${project.rows} р.`,
    86,
    y + 12
  );
  y += 58;

  // Yarn & consumption row
  const yarnLine = [
    project.yarnBrand || 'Пряжа не указана',
    project.yarnColor,
    project.yarnDeducted && project.deductedSkeins
      ? `списано ${project.deductedSkeins} мот.`
      : project.plannedSkeins
        ? `план ${project.plannedSkeins} мот.`
        : '',
  ]
    .filter(Boolean)
    .join('  ·  ');
  ctx.fillStyle = '#2D6A56';
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText(yarnLine, 86, y);
  y += 44;

  // Story & details block
  const storyParts: string[] = [];
  if (project.story?.recipient) storyParts.push(`Для кого: ${project.story.recipient}`);
  if (project.story?.occasion) storyParts.push(`Повод: ${project.story.occasion}`);
  if (evenings > 0) storyParts.push(`В работе: ${pluralEvenings(evenings)}`);
  if (totalMinutes > 0) storyParts.push(`${totalMinutes} мин.`);

  if (storyParts.length > 0) {
    ctx.fillStyle = '#1E2522';
    ctx.font = '500 21px system-ui, sans-serif';
    y = wrapText(ctx, storyParts.join('  ·  '), 86, y, 788, 32, 2);
    y += 10;
  }

  if (project.story?.memory) {
    ctx.fillStyle = '#5B6460';
    ctx.font = 'italic 22px Georgia, serif';
    y = wrapText(ctx, `«${project.story.memory}»`, 86, y + 6, 788, 32, 3);
  } else if (project.notes.trim()) {
    ctx.fillStyle = '#5B6460';
    ctx.font = '400 20px system-ui, sans-serif';
    y = wrapText(ctx, project.notes.replace(/[*#_`-]+/g, ' ').trim(), 86, y + 6, 788, 30, 3);
  }

  // Footer line
  ctx.strokeStyle = '#E3E0D8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(86, 1086);
  ctx.lineTo(874, 1086);
  ctx.stroke();

  ctx.fillStyle = '#2D6A56';
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText(
    `Вместе с ${state.pet.name} (${petName})  ·  ур. ${project.startPetLevel} → ${project.endPetLevel ?? project.startPetLevel}`,
    86,
    1126
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#5B6460';
  ctx.font = '500 20px system-ui, sans-serif';
  ctx.fillText(project.finishedDate ?? project.startDate, 874, 1126);

  const safeName = project.name.toLowerCase().replace(/[^a-zа-яё0-9]+/gi, '-').replace(/^-|-$/g, '') || 'project';
  triggerDownload(canvas.toDataURL('image/png'), `yarnmate-${safeName}.png`);
}

export function exportStashPng(stash: YarnStashItem[]): void {
  const rowH = 88;
  const headerH = 220;
  const footerH = 84;
  const visibleItems = stash.slice(0, 40);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = Math.max(540, headerH + Math.max(1, visibleItems.length) * rowH + footerH);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#F7F6F3';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(36, 36, canvas.width - 72, canvas.height - 72);
  ctx.strokeStyle = '#E3E0D8';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

  // Totals
  let totalSkeins = 0;
  let totalGrams = 0;
  let totalMeters = 0;
  for (const item of stash) {
    const left = Math.max(0, item.skeinsTotal - item.skeinsUsed);
    totalSkeins += left;
    totalGrams += left * item.gramsPerSkein;
    totalMeters += left * item.metersPerSkein;
  }

  ctx.fillStyle = '#1E2522';
  ctx.font = '600 42px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Склад пряжи · YarnMate', 76, 108);

  ctx.fillStyle = '#5B6460';
  ctx.font = '500 22px system-ui, sans-serif';
  ctx.fillText(
    `Позиций: ${stash.length}  ·  Осталось: ${Math.round(totalSkeins * 10) / 10} мот.  ·  ${Math.round(totalGrams)} г  ·  ${Math.round(totalMeters)} м`,
    76,
    152
  );

  ctx.strokeStyle = '#E3E0D8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(76, 184);
  ctx.lineTo(1004, 184);
  ctx.stroke();

  if (visibleItems.length === 0) {
    ctx.fillStyle = '#5B6460';
    ctx.font = '400 24px system-ui, sans-serif';
    ctx.fillText('Склад пока пуст.', 76, 260);
  } else {
    visibleItems.forEach((item, idx) => {
      const y = headerH + idx * rowH;
      const left = Math.max(0, Math.round((item.skeinsTotal - item.skeinsUsed) * 10) / 10);
      const grams = Math.round(left * item.gramsPerSkein);
      const meters = Math.round(left * item.metersPerSkein);

      // Color swatch ball
      ctx.beginPath();
      ctx.arc(102, y + 36, 20, 0, Math.PI * 2);
      ctx.fillStyle = item.colorHex;
      ctx.fill();
      ctx.strokeStyle = 'rgba(30,37,34,0.2)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#1E2522';
      ctx.font = '600 24px system-ui, sans-serif';
      ctx.fillText(item.brand.slice(0, 44), 140, y + 31);

      ctx.fillStyle = '#5B6460';
      ctx.font = '400 18px system-ui, sans-serif';
      const meta = [
        item.colorName || 'Без цвета',
        YARN_WEIGHTS[item.weight].label,
        item.dyeLot ? `лот ${item.dyeLot}` : '',
        item.location,
      ]
        .filter(Boolean)
        .join(' · ');
      ctx.fillText(meta.slice(0, 74), 140, y + 59);

      ctx.textAlign = 'right';
      ctx.fillStyle = left > 0 ? '#2D6A56' : '#9E473D';
      ctx.font = '700 22px ui-monospace, monospace';
      ctx.fillText(`${left} / ${item.skeinsTotal} мот.`, 1004, y + 32);

      ctx.fillStyle = '#5B6460';
      ctx.font = '400 18px ui-monospace, monospace';
      ctx.fillText(`${grams} г · ${meters} м`, 1004, y + 59);

      if (idx < visibleItems.length - 1) {
        ctx.strokeStyle = '#EFECE6';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(76, y + rowH - 6);
        ctx.lineTo(1004, y + rowH - 6);
        ctx.stroke();
      }
    });
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#9BA5A0';
  ctx.font = '400 17px system-ui, sans-serif';
  ctx.fillText(`Дата описи: ${formatDateKey()}`, 76, canvas.height - 54);
  if (stash.length > 40) {
    ctx.textAlign = 'right';
    ctx.fillText(`Показаны первые 40 из ${stash.length} позиций (полный список — в PDF)`, 1004, canvas.height - 54);
  }

  triggerDownload(canvas.toDataURL('image/png'), `yarnmate-yarn-stash-${formatDateKey()}.png`);
}
