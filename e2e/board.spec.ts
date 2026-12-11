import { expect, test } from '@playwright/test';
test('M1: validate, create, read, edit, move, reload, cancel delete, delete',async({page})=>{
 await page.goto('http://127.0.0.1:5173');
 await page.getByRole('button',{name:'Thêm',exact:true}).click();
 await expect(page.getByRole('alert')).toContainText('Title is required');
 await page.getByLabel('Tiêu đề',{exact:true}).fill('x'.repeat(81));
 await page.getByRole('button',{name:'Thêm',exact:true}).click();
 await expect(page.getByRole('alert')).toContainText('at most 80');
 const title=`Demo ${Date.now()}`;
 await page.getByLabel('Tiêu đề',{exact:true}).fill(title);await page.getByLabel('Người phụ trách',{exact:true}).fill('Lan');
 await page.getByRole('button',{name:'Thêm',exact:true}).click();
 let card=page.getByRole('article',{name:title,exact:true});await expect(card).toBeVisible();
 await card.getByRole('button',{name:'Sửa',exact:true}).click();
 await page.getByLabel('Tiêu đề',{exact:true}).fill(`${title} updated`);await page.getByRole('button',{name:'Lưu',exact:true}).click();
 card=page.getByRole('article',{name:`${title} updated`,exact:true});await expect(card).toBeVisible();
 await card.getByRole('combobox').selectOption('doing');await expect(card.getByRole('combobox')).toHaveValue('doing');
 await page.reload();await expect(card.getByRole('combobox')).toHaveValue('doing');
 page.once('dialog',d=>d.dismiss());await card.getByRole('button',{name:'Xóa',exact:true}).click();await expect(card).toBeVisible();
 await page.screenshot({path:'docs/evidence/session02-board.png',fullPage:true});
 page.once('dialog',d=>d.accept());await card.getByRole('button',{name:'Xóa',exact:true}).click();await expect(card).toHaveCount(0);
});
test('S1 vague: empty input accepted and tasks lost after reload',async({page})=>{
 await page.goto('http://127.0.0.1:5174');await page.getByRole('button',{name:'Thêm',exact:true}).click();await expect(page.getByRole('article')).toHaveCount(1);
 await page.reload();await expect(page.getByRole('article')).toHaveCount(0);
});
test('S1 structured: validation, move and persistence; corrupt localStorage recovers',async({page})=>{
 await page.goto('http://127.0.0.1:5175');await page.getByRole('button',{name:'Thêm',exact:true}).click();await expect(page.getByRole('alert')).toContainText('Title is required');
 await page.getByLabel('Tiêu đề',{exact:true}).fill('x'.repeat(81));await page.getByRole('button',{name:'Thêm',exact:true}).click();await expect(page.getByRole('alert')).toContainText('at most 80');
 await page.getByLabel('Tiêu đề',{exact:true}).fill('Write PRD draft');await page.getByLabel('Người phụ trách',{exact:true}).fill('Lan');await page.getByRole('button',{name:'Thêm',exact:true}).click();
 const card=page.getByRole('article',{name:'Write PRD draft'});await card.getByRole('combobox').selectOption('done');await page.reload();await expect(card.getByRole('combobox')).toHaveValue('done');
 await page.screenshot({path:'docs/evidence/session01-structured.png',fullPage:true});
 await page.evaluate(()=>localStorage.setItem('team-board-structured-v1','{broken'));await page.reload();await expect(page.getByRole('article')).toHaveCount(0);
});
