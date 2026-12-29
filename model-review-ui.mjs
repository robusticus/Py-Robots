// Show submitted models and let reviewers approve, reject or flag designs.
// The application supplies authenticated requests and its existing garage renderer.
export function modelDialogs({ api, modal, escape: esc, button, paint, account, refresh, notice }) {
    const close = () => button('close', 'Close')
    const title = (text) => '<div class="spread"><h2>' + text + '</h2>' + close() + '</div>'
    const status = (row) => '<span class="model-state ' + row.status + '">' + row.status + '</span>'
    const summary = (row) =>
        '<strong>' +
        esc(row.robot) +
        ' · v' +
        row.version +
        '</strong><small>' +
        esc(row.owner) +
        ' · ' +
        new Date(row.created).toLocaleDateString() +
        '</small>'
    async function list(queue, offset = 0, panel) {
        const { items, more } = await api('model-list', { queue, offset })
        const render = panel ? html => { panel.innerHTML = html } : modal
        render(
            (panel ? '' : title(queue ? 'Model review' : 'My models')) +
                '<p>' +
                (queue
                    ? 'Review submissions, reports and past decisions.'
                    : 'Use your MCP agent to design a robot. Only approved versions appear in public matches.') +
                '</p>' +
                (items
                    .map(
                        (row) =>
                            '<button class="model-row" data-do="view-model-' +
                            row.id +
                            '"><span>' +
                            summary(row) +
                            '</span>' +
                            (row.reports ? '<small>' + row.reports + ' reports</small>' : '') +
                            (row.status === 'pending' && !row.mailed
                                ? '<small>Email failed</small>'
                                : '') +
                            status(row) +
                            '</button>',
                    )
                    .join('') || '<p>No models yet.</p>') +
                '<div class="actions">' +
                (offset
                    ? button('models-' + Number(queue) + '-' + (offset - 20), 'Previous')
                    : '') +
                (more ? button('models-' + Number(queue) + '-' + (offset + 20), 'Next') : '') +
                '</div>',
        )
    }
    async function view(id) {
        const row = await api('model-view', { id })
        const admin = account().model_admin
        const pending = admin && row.status === 'pending',
            approved = admin && row.status === 'approved'
        const actions = pending
            ? [
                  ['approve', 'Approve'],
                  ['reject', 'Reject'],
                  ['warn', 'Reject & warn'],
                  ...(!row.mailed ? [['retry', 'Retry email']] : []),
              ]
            : approved
              ? [
                    ['suspend', 'Suspend'],
                    ...(row.reports.length ? [['dismiss', 'Dismiss reports']] : []),
                ]
              : []
        modal(
            title('Model #' + id) +
                '<div class="model-row"><span>' +
                summary(row) +
                '</span>' +
                status(row) +
                '</div>' +
                '<canvas width="860" height="550" class="model-inspect" aria-label="3D robot preview"></canvas><small>Drag to rotate and tilt · Scroll to zoom</small>' +
                '<label>Barrel elevation <output>0°</output><input type="range" min="0" max="75" value="0" class="model-elevation"></label>' +
                '<div class="actions model-views">' +
                ['Front', 'Rear', 'Left', 'Right', 'Top', 'Bottom']
                    .map((name, i) => '<button data-view="' + i + '">' + name + '</button>')
                    .join('') +
                '</div>' +
                (row.reviewer
                    ? '<p>' +
                      (row.warned ? 'Warning · ' : '') +
                      'Reviewed by ' +
                      esc(row.reviewer) +
                      (row.reason ? ' — ' + esc(row.reason) : '') +
                      '</p>'
                    : '') +
                row.reports
                    .map(
                        (report) =>
                            '<p>Report from ' +
                            esc(report.reporter) +
                            ' — ' +
                            esc(report.reason) +
                            '</p>',
                    )
                    .join('') +
                (actions.length
                    ? '<label>Review note<input id="review-note" maxlength="500" placeholder="Required for rejection or suspension"></label><div class="actions">' +
                      actions
                          .map(
                              ([value, label]) =>
                                  '<button data-review="' +
                                  value +
                                  '" class="' +
                                  (value === 'approve' ? 'primary' : '') +
                                  '">' +
                                  label +
                                  '</button>',
                          )
                          .join('') +
                      '</div><p role="alert"></p>'
                    : '') +
                button('models-' + Number(admin) + '-0', admin ? 'Review queue' : 'My models'),
        )
        const canvas = document.querySelector('.model-inspect'),
            panel = canvas.closest('dialog')
        let yaw = 0.8,
            pitch = 0.4,
            scale = 1
        const elevation = panel.querySelector('.model-elevation')
        const redraw = () => paint(canvas, row, yaw, pitch, scale, elevation.valueAsNumber)
        elevation.oninput = () => {
            elevation.previousElementSibling.value = elevation.value + '°'
            redraw()
        }
        redraw()
        const views = [
            [Math.PI / 2, 0],
            [-Math.PI / 2, 0],
            [Math.PI, 0],
            [0, 0],
            [0, Math.PI / 2],
            [0, -Math.PI / 2],
        ]
        for (const b of panel.querySelectorAll('[data-view]'))
            b.onclick = () => {
                ;[yaw, pitch] = views[b.dataset.view]
                scale = 1
                redraw()
            }
        canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId)
        canvas.onpointermove = (e) => {
            if (!canvas.hasPointerCapture(e.pointerId)) return
            yaw -= e.movementX * 0.015
            pitch = Math.min(Math.PI / 2, Math.max(-Math.PI / 2, pitch + e.movementY * 0.015))
            redraw()
        }
        canvas.onwheel = (e) => {
            e.preventDefault()
            scale = Math.max(0.5, Math.min(3, scale * Math.exp(-e.deltaY * 0.001)))
            redraw()
        }
        for (const b of panel.querySelectorAll('[data-review]'))
            b.onclick = async () => {
                b.disabled = true
                try {
                    await api('model-review', {
                        id,
                        action: b.dataset.review,
                        reason: panel.querySelector('#review-note').value,
                    })
                    if (row.owner === account().name) await refresh()
                    await view(id)
                } catch (e) {
                    panel.querySelector('[role=alert]').textContent = e.message
                    b.disabled = false
                }
            }
    }
    async function dispatch(action, panel) {
        try {
            if (action.startsWith('view-model-')) await view(Number(action.slice(11)))
            else if (action.startsWith('models-')) {
                const [, queue, offset] = action.split('-')
                await list(queue === '1', Number(offset), panel)
            }
        } catch (e) {
            if (panel) panel.textContent = e.message
            else notice(e.message)
        }
    }
    return dispatch
}
