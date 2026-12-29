// Send source to the isolated syntax checker so a save can report errors without executing the robot.
const { runWorker } = require('./runner.cjs')

module.exports = function checkRobot(source) {
    if (typeof source !== 'string' || source.length > 12000)
        return Promise.reject(Error('Robot code must be at most 12,000 characters.'))
    return runWorker('compile', source)
}
