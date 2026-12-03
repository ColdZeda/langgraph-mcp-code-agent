const decisions = document.querySelectorAll('[data-decision]');
const reset = document.querySelector('[data-reset]');
const feedback = document.querySelector('#decision-message');

for (const button of decisions) {
  button.addEventListener('click', () => {
    feedback.textContent = button.dataset.decision === 'allow'
      ? '已允许本次调用。执行器可以写入 note.txt。'
      : '已拒绝本次调用。note.txt 保持原样。';
    for (const choice of decisions) choice.hidden = true;
    reset.hidden = false;
    reset.focus();
  });
}
reset.addEventListener('click', () => {
  for (const choice of decisions) choice.hidden = false;
  reset.hidden = true;
  feedback.textContent = '选择一个操作，查看这次调用的结果。';
  decisions[0].focus();
});

const captions = {
  home: '首页提供「浏览工作目录」和「总结 README」两个只读示例。点击后可编辑提示词。',
  route: '此回放中的简单任务直达 Executor，状态条显示当前节点和步骤。',
  permission: '写入前核对路径和内容。拒绝只拦本次调用，也可选择停止整项任务。',
  result: 'E003 验收通过，回答先给出默认值 10，再列出代码依据和 5 次工具调用。',
};
const screenshots = document.querySelectorAll('[data-screen]');
for (const button of screenshots) {
  button.addEventListener('click', () => {
    const key = button.dataset.screen;
    const url = `img/${key}.png`;
    const image = document.querySelector('#screen-img');
    image.src = url;
    image.alt = captions[key];
    document.querySelector('#screen-link').href = url;
    document.querySelector('#full-image').href = url;
    document.querySelector('#screen-caption').textContent = captions[key];
    for (const item of screenshots) {
      item.setAttribute('aria-pressed', String(item === button));
    }
  });
}
