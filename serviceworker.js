"use strict";

const CACHE_NAME = "brickcode-offline-1.8.0-562f4180d344";
const CORE_PRECACHE_URLS = [
  "./",
  "./ai.2.min.js",
  "./asseteditor.html",
  "./assets-and-docs.js",
  "./beta-theme.js",
  "./blockly.css",
  "./blockly.html",
  "./blockly/media/1x1.gif",
  "./blockly/media/click.mp3",
  "./blockly/media/delete-icon.svg",
  "./blockly/media/delete.mp3",
  "./blockly/media/disconnect.mp3",
  "./blockly/media/drop.mp3",
  "./blockly/media/dropdown-arrow.svg",
  "./blockly/media/foldout-icon.svg",
  "./blockly/media/handclosed.cur",
  "./blockly/media/handdelete.cur",
  "./blockly/media/handopen.cur",
  "./blockly/media/pilcrow.png",
  "./blockly/media/quote0.png",
  "./blockly/media/quote1.png",
  "./blockly/media/resize-handle.svg",
  "./blockly/media/sprites.svg",
  "./codeembed.html",
  "./common-sim.js",
  "./controller.html",
  "./docfiles/abuse.html",
  "./docfiles/appmeta.html",
  "./docfiles/apptracking.html",
  "./docfiles/apptrackingweb.html",
  "./docfiles/docs.html",
  "./docfiles/docs.js",
  "./docfiles/domains-template.html",
  "./docfiles/editorcards.html",
  "./docfiles/error.html",
  "./docfiles/evaluate-button.html",
  "./docfiles/footer.html",
  "./docfiles/head.html",
  "./docfiles/header.html",
  "./docfiles/langpicker.html",
  "./docfiles/logo.png",
  "./docfiles/macros.html",
  "./docfiles/meta.html",
  "./docfiles/offline-app-body.html",
  "./docfiles/offline-app-head.html",
  "./docfiles/offline-app-trademarks.html",
  "./docfiles/package.html",
  "./docfiles/pageheader.html",
  "./docfiles/pxtweb/README.md",
  "./docfiles/pxtweb/browserRedirect.ts",
  "./docfiles/pxtweb/cookieCompliance.ts",
  "./docfiles/pxtweb/tsconfig.json",
  "./docfiles/robotsmeta.html",
  "./docfiles/script-page.css",
  "./docfiles/script.html",
  "./docfiles/scripthead.html",
  "./docfiles/stream.html",
  "./docfiles/style.css",
  "./docfiles/target.css",
  "./docfiles/target.js",
  "./docfiles/targetconfig.html",
  "./docfiles/thin-footer.html",
  "./docfiles/tickevent.html",
  "./docfiles/tocheader.html",
  "./docfiles/tracking.html",
  "./docfiles/vs.css",
  "./docs-translations.js",
  "./docs.html",
  "./docs/SUMMARY.md",
  "./docs/about.md",
  "./docs/about/editor-features.md",
  "./docs/beta.md",
  "./docs/blocks-embed.md",
  "./docs/blocks.md",
  "./docs/blocks/custom.md",
  "./docs/blocks/javascript-blocks.md",
  "./docs/blocks/logic.md",
  "./docs/blocks/logic/boolean.md",
  "./docs/blocks/logic/if.md",
  "./docs/blocks/loops.md",
  "./docs/blocks/loops/break.md",
  "./docs/blocks/loops/continue.md",
  "./docs/blocks/loops/for-of.md",
  "./docs/blocks/loops/for.md",
  "./docs/blocks/loops/repeat.md",
  "./docs/blocks/loops/while.md",
  "./docs/blocks/math.md",
  "./docs/blocks/on-start.md",
  "./docs/blocks/pause-until.md",
  "./docs/blocks/variables.md",
  "./docs/blocks/variables/assign.md",
  "./docs/blocks/variables/change.md",
  "./docs/blocks/variables/var.md",
  "./docs/bluetooth.md",
  "./docs/browsers.md",
  "./docs/browsers/linux.md",
  "./docs/browsers/mac.md",
  "./docs/browsers/no-auto-save.md",
  "./docs/browsers/technical.md",
  "./docs/browsers/windows.md",
  "./docs/cli.md",
  "./docs/code.md",
  "./docs/coding.md",
  "./docs/coding/autonomous-parking.md",
  "./docs/coding/cruise-control.md",
  "./docs/coding/ignition.md",
  "./docs/coding/light-the-way-1.md",
  "./docs/coding/light-the-way-2.md",
  "./docs/coding/light-the-way-3.md",
  "./docs/coding/line-detection.md",
  "./docs/coding/object-detection.md",
  "./docs/coding/reverse-beeper-1.md",
  "./docs/coding/reverse-beeper-2.md",
  "./docs/coding/reverse-beeper-3.md",
  "./docs/coding/reversing-the-robot-1.md",
  "./docs/coding/reversing-the-robot-2.md",
  "./docs/coding/reversing-the-robot-3.md",
  "./docs/coding/roaming-1.md",
  "./docs/coding/roaming-2.md",
  "./docs/coding/three-point-turn-1.md",
  "./docs/coding/three-point-turn-2.md",
  "./docs/coding/three-point-turn-3.md",
  "./docs/coding/traffic-lights-1.md",
  "./docs/coding/traffic-lights-2.md",
  "./docs/coding/traffic-lights-3.md",
  "./docs/contact.md",
  "./docs/design-engineering.md",
  "./docs/design-engineering/make-it-communicate.md",
  "./docs/design-engineering/make-it-move.md",
  "./docs/design-engineering/make-it-smarter.md",
  "./docs/device/error-codes.md",
  "./docs/device/simulator.md",
  "./docs/device/usb.md",
  "./docs/device/usb/troubleshooting.md",
  "./docs/docs.md",
  "./docs/examples.md",
  "./docs/examples/core-set/gyroboy-blocks.md",
  "./docs/examples/core-set/gyroboy-labview.md",
  "./docs/examples/core-set/puppy-labview.md",
  "./docs/examples/core-set/robotarm-labview.md",
  "./docs/examples/crane-labview.md",
  "./docs/examples/distance-measurer.md",
  "./docs/examples/gyro-boy-labview.md",
  "./docs/examples/happy-unhappy.md",
  "./docs/examples/line-follower-pid.md",
  "./docs/experiments.md",
  "./docs/extensions.md",
  "./docs/extensions/approval.md",
  "./docs/extensions/simulator-extensions.md",
  "./docs/faq.md",
  "./docs/fll.md",
  "./docs/getting-started.md",
  "./docs/getting-started/try-tutorial.md",
  "./docs/getting-started/try.md",
  "./docs/getting-started/use.md",
  "./docs/github.md",
  "./docs/github/SUMMARY.md",
  "./docs/github/classroom.md",
  "./docs/github/commit.md",
  "./docs/github/diff.md",
  "./docs/github/explorer.md",
  "./docs/github/faq.md",
  "./docs/github/fork.md",
  "./docs/github/getting-started.md",
  "./docs/github/history.md",
  "./docs/github/monorepo.md",
  "./docs/github/offline.md",
  "./docs/github/pages.md",
  "./docs/github/private-assignments.md",
  "./docs/github/public-assignments.md",
  "./docs/github/release.md",
  "./docs/github/sign-up.md",
  "./docs/github/test-extension.md",
  "./docs/github/token.md",
  "./docs/homepage-content.md",
  "./docs/identity/cloud-sync.md",
  "./docs/identity/sign-in.md",
  "./docs/javascript.md",
  "./docs/javascript/call.md",
  "./docs/javascript/classes.md",
  "./docs/javascript/functions.md",
  "./docs/javascript/generics.md",
  "./docs/javascript/interfaces.md",
  "./docs/javascript/operators.md",
  "./docs/javascript/sequence.md",
  "./docs/javascript/statements.md",
  "./docs/javascript/sts.md",
  "./docs/javascript/types.md",
  "./docs/javascript/variables.md",
  "./docs/labview.md",
  "./docs/lessons.md",
  "./docs/lessons/line-detection.md",
  "./docs/lessons/make-it-move-tutorial.md",
  "./docs/lessons/make-it-move.md",
  "./docs/maker.md",
  "./docs/maker/movement-detector.md",
  "./docs/maker/puppet.md",
  "./docs/maker/security-gadget.md",
  "./docs/maker/sound-machine.md",
  "./docs/maker/sound-of-color.md",
  "./docs/multiplayer.md",
  "./docs/offline.md",
  "./docs/online-learning.md",
  "./docs/projects.md",
  "./docs/projects/SUMMARY.md",
  "./docs/python.md",
  "./docs/python/call.md",
  "./docs/python/classes.md",
  "./docs/python/functions.md",
  "./docs/python/operators.md",
  "./docs/python/sequence.md",
  "./docs/python/statements.md",
  "./docs/python/variables.md",
  "./docs/raspberry-pi.md",
  "./docs/reference.md",
  "./docs/reference/arrays.md",
  "./docs/reference/arrays/create.md",
  "./docs/reference/arrays/get.md",
  "./docs/reference/arrays/index-of.md",
  "./docs/reference/arrays/insert-at.md",
  "./docs/reference/arrays/length.md",
  "./docs/reference/arrays/pick-random.md",
  "./docs/reference/arrays/pop.md",
  "./docs/reference/arrays/push.md",
  "./docs/reference/arrays/remove-at-statement.md",
  "./docs/reference/arrays/remove-at.md",
  "./docs/reference/arrays/reverse.md",
  "./docs/reference/arrays/set.md",
  "./docs/reference/arrays/shift.md",
  "./docs/reference/arrays/unshift.md",
  "./docs/reference/brick.md",
  "./docs/reference/brick/battery-level.md",
  "./docs/reference/brick/battery-property.md",
  "./docs/reference/brick/button/is-pressed.md",
  "./docs/reference/brick/button/on-event.md",
  "./docs/reference/brick/button/pause-until.md",
  "./docs/reference/brick/button/was-pressed.md",
  "./docs/reference/brick/clear-line.md",
  "./docs/reference/brick/clear-lines.md",
  "./docs/reference/brick/clear-screen.md",
  "./docs/reference/brick/draw-image.md",
  "./docs/reference/brick/exit-program.md",
  "./docs/reference/brick/set-status-light.md",
  "./docs/reference/brick/show-image.md",
  "./docs/reference/brick/show-mood.md",
  "./docs/reference/brick/show-number.md",
  "./docs/reference/brick/show-ports.md",
  "./docs/reference/brick/show-string.md",
  "./docs/reference/brick/show-value.md",
  "./docs/reference/console.md",
  "./docs/reference/console/log-value.md",
  "./docs/reference/console/log.md",
  "./docs/reference/console/send-to-screen.md",
  "./docs/reference/control.md",
  "./docs/reference/control/assert.md",
  "./docs/reference/control/device-dal-version.md",
  "./docs/reference/control/device-long-serial-number.md",
  "./docs/reference/control/device-serial-number.md",
  "./docs/reference/control/millis.md",
  "./docs/reference/control/on-event.md",
  "./docs/reference/control/panic.md",
  "./docs/reference/control/pause-until.md",
  "./docs/reference/control/raise-event.md",
  "./docs/reference/control/reset.md",
  "./docs/reference/control/run-in-background.md",
  "./docs/reference/control/run-in-parallel.md",
  "./docs/reference/control/seconds.md",
  "./docs/reference/control/timer.md",
  "./docs/reference/control/timer/millis.md",
  "./docs/reference/control/timer/pause-until.md",
  "./docs/reference/control/timer/reset.md",
  "./docs/reference/control/timer/seconds.md",
  "./docs/reference/control/wait-for-event.md",
  "./docs/reference/control/wait-micros.md",
  "./docs/reference/images.md",
  "./docs/reference/images/clear.md",
  "./docs/reference/images/create.md",
  "./docs/reference/images/draw-circle.md",
  "./docs/reference/images/draw-line.md",
  "./docs/reference/images/draw-rect.md",
  "./docs/reference/images/fill-circle.md",
  "./docs/reference/images/fill-rect.md",
  "./docs/reference/images/get-dimension.md",
  "./docs/reference/images/image/clone.md",
  "./docs/reference/images/image/flip-x.md",
  "./docs/reference/images/image/flip-y.md",
  "./docs/reference/images/image/rotated.md",
  "./docs/reference/images/screen-image.md",
  "./docs/reference/images/sprite-image.md",
  "./docs/reference/input.md",
  "./docs/reference/loops/forever.md",
  "./docs/reference/loops/pause.md",
  "./docs/reference/math.md",
  "./docs/reference/math/abs.md",
  "./docs/reference/math/constant.md",
  "./docs/reference/math/constrain.md",
  "./docs/reference/math/from-char-code.md",
  "./docs/reference/math/map.md",
  "./docs/reference/math/max.md",
  "./docs/reference/math/min.md",
  "./docs/reference/math/randint.md",
  "./docs/reference/math/random-range.md",
  "./docs/reference/math/random.md",
  "./docs/reference/math/trigonometry.md",
  "./docs/reference/motors.md",
  "./docs/reference/motors/motor/angle.md",
  "./docs/reference/motors/motor/clear-counts.md",
  "./docs/reference/motors/motor/ramp.md",
  "./docs/reference/motors/motor/reset.md",
  "./docs/reference/motors/motor/run.md",
  "./docs/reference/motors/motor/set-brake-settle-time.md",
  "./docs/reference/motors/motor/set-brake.md",
  "./docs/reference/motors/motor/set-inverted.md",
  "./docs/reference/motors/motor/set-regulated.md",
  "./docs/reference/motors/motor/set-run-phase.md",
  "./docs/reference/motors/motor/speed.md",
  "./docs/reference/motors/motor/stop.md",
  "./docs/reference/motors/reset-all.md",
  "./docs/reference/motors/stop-all.md",
  "./docs/reference/motors/synced/steer.md",
  "./docs/reference/motors/synced/tank.md",
  "./docs/reference/music.md",
  "./docs/reference/music/beat.md",
  "./docs/reference/music/change-tempo-by.md",
  "./docs/reference/music/composing-sounds.md",
  "./docs/reference/music/note-frequency.md",
  "./docs/reference/music/play-sound-effect-until-done.md",
  "./docs/reference/music/play-sound-effect.md",
  "./docs/reference/music/play-sound-until-done.md",
  "./docs/reference/music/play-sound.md",
  "./docs/reference/music/play-tone.md",
  "./docs/reference/music/rest.md",
  "./docs/reference/music/ring-tone.md",
  "./docs/reference/music/set-output.md",
  "./docs/reference/music/set-pitch-pin.md",
  "./docs/reference/music/set-speaker-volume.md",
  "./docs/reference/music/set-tempo.md",
  "./docs/reference/music/set-tone.md",
  "./docs/reference/music/set-volume.md",
  "./docs/reference/music/sounds.md",
  "./docs/reference/music/stop-all-sounds.md",
  "./docs/reference/music/tempo.md",
  "./docs/reference/pins.md",
  "./docs/reference/pins/analog-read.md",
  "./docs/reference/pins/analog-set-period.md",
  "./docs/reference/pins/analog-write.md",
  "./docs/reference/pins/create-i2c.md",
  "./docs/reference/pins/create-spi.md",
  "./docs/reference/pins/digital-read.md",
  "./docs/reference/pins/digital-write.md",
  "./docs/reference/pins/i2c-read-number.md",
  "./docs/reference/pins/i2c-read-register.md",
  "./docs/reference/pins/i2c-write-number.md",
  "./docs/reference/pins/i2c-write-register.md",
  "./docs/reference/pins/on-event.md",
  "./docs/reference/pins/on-pulsed.md",
  "./docs/reference/pins/pulse-duration.md",
  "./docs/reference/pins/pulse-in.md",
  "./docs/reference/pins/servo-set-pulse.md",
  "./docs/reference/pins/servo-write.md",
  "./docs/reference/pins/set-pull.md",
  "./docs/reference/pins/spi-frequency.md",
  "./docs/reference/pins/spi-mode.md",
  "./docs/reference/pins/spi-transfer.md",
  "./docs/reference/pins/spi-write.md",
  "./docs/reference/pins/what-is-pwm.md",
  "./docs/reference/sensors.md",
  "./docs/reference/sensors/beacon.md",
  "./docs/reference/sensors/beacon/is-pressed.md",
  "./docs/reference/sensors/beacon/on-event.md",
  "./docs/reference/sensors/beacon/pause-until.md",
  "./docs/reference/sensors/beacon/set-remote-channel.md",
  "./docs/reference/sensors/beacon/was-pressed.md",
  "./docs/reference/sensors/color-sensor.md",
  "./docs/reference/sensors/color-sensor/ambient-light.md",
  "./docs/reference/sensors/color-sensor/calibrate-light.md",
  "./docs/reference/sensors/color-sensor/color.md",
  "./docs/reference/sensors/color-sensor/is-color-detected.md",
  "./docs/reference/sensors/color-sensor/light.md",
  "./docs/reference/sensors/color-sensor/on-color-detected.md",
  "./docs/reference/sensors/color-sensor/on-light-detected.md",
  "./docs/reference/sensors/color-sensor/pause-until-color-detected.md",
  "./docs/reference/sensors/color-sensor/pause-until-light-detected.md",
  "./docs/reference/sensors/color-sensor/reflected-light.md",
  "./docs/reference/sensors/color-sensor/set-threshold.md",
  "./docs/reference/sensors/color-sensor/threshold.md",
  "./docs/reference/sensors/color.md",
  "./docs/reference/sensors/gyro.md",
  "./docs/reference/sensors/gyro/angle.md",
  "./docs/reference/sensors/gyro/calibrate.md",
  "./docs/reference/sensors/gyro/compute-drift.md",
  "./docs/reference/sensors/gyro/drift.md",
  "./docs/reference/sensors/gyro/pause-until-rotated.md",
  "./docs/reference/sensors/gyro/rate.md",
  "./docs/reference/sensors/gyro/reset.md",
  "./docs/reference/sensors/infrared.md",
  "./docs/reference/sensors/infrared/on-event.md",
  "./docs/reference/sensors/infrared/pause-until.md",
  "./docs/reference/sensors/infrared/proximity-threshold.md",
  "./docs/reference/sensors/infrared/proximity.md",
  "./docs/reference/sensors/infrared/set-proximity-threshold.md",
  "./docs/reference/sensors/nxt-light-sensor.md",
  "./docs/reference/sensors/nxt-light-sensor/light.md",
  "./docs/reference/sensors/nxt-light-sensor/set-ambient-range.md",
  "./docs/reference/sensors/nxt-light-sensor/set-reflected-range.md",
  "./docs/reference/sensors/nxt-sound-sensor.md",
  "./docs/reference/sensors/nxt-sound-sensor/set-db-range.md",
  "./docs/reference/sensors/nxt-sound-sensor/set-dba-range.md",
  "./docs/reference/sensors/nxt-sound-sensor/sound-level-raw.md",
  "./docs/reference/sensors/nxt-sound-sensor/sound-level.md",
  "./docs/reference/sensors/nxt-touch-sensor.md",
  "./docs/reference/sensors/nxt-touch-sensor/is-pressed.md",
  "./docs/reference/sensors/nxt-touch-sensor/on-event.md",
  "./docs/reference/sensors/nxt-touch-sensor/pause-until.md",
  "./docs/reference/sensors/nxt-touch-sensor/was-pressed.md",
  "./docs/reference/sensors/touch-sensor.md",
  "./docs/reference/sensors/touch-sensor/is-pressed.md",
  "./docs/reference/sensors/touch-sensor/on-event.md",
  "./docs/reference/sensors/touch-sensor/pause-until.md",
  "./docs/reference/sensors/touch-sensor/was-pressed.md",
  "./docs/reference/sensors/ultrasonic.md",
  "./docs/reference/sensors/ultrasonic/distance.md",
  "./docs/reference/sensors/ultrasonic/on-event.md",
  "./docs/reference/sensors/ultrasonic/pause-until.md",
  "./docs/reference/sensors/ultrasonic/set-threshold.md",
  "./docs/reference/sensors/ultrasonic/threshold.md",
  "./docs/reference/storage.md",
  "./docs/reference/storage/append-csv-headers.md",
  "./docs/reference/storage/append-csv.md",
  "./docs/reference/storage/append-line.md",
  "./docs/reference/storage/append.md",
  "./docs/reference/storage/csv-files.md",
  "./docs/reference/storage/csv-row-count.md",
  "./docs/reference/storage/exists.md",
  "./docs/reference/storage/limit.md",
  "./docs/reference/storage/overwrite-csv-headers.md",
  "./docs/reference/storage/overwrite.md",
  "./docs/reference/storage/read-csv-cell.md",
  "./docs/reference/storage/read-csv-row.md",
  "./docs/reference/storage/read.md",
  "./docs/reference/storage/remove.md",
  "./docs/reference/storage/set-csv-separator.md",
  "./docs/reference/storage/size.md",
  "./docs/reference/storage/text-files.md",
  "./docs/reference/string.md",
  "./docs/reference/text.md",
  "./docs/reference/text/char-at.md",
  "./docs/reference/text/char-code-at.md",
  "./docs/reference/text/compare.md",
  "./docs/reference/text/convert-to-text.md",
  "./docs/reference/text/includes.md",
  "./docs/reference/text/index-of.md",
  "./docs/reference/text/is-empty.md",
  "./docs/reference/text/join.md",
  "./docs/reference/text/length.md",
  "./docs/reference/text/parse-float.md",
  "./docs/reference/text/parse-int.md",
  "./docs/reference/text/split.md",
  "./docs/reference/text/substr.md",
  "./docs/reference/usb-serial.md",
  "./docs/reference/usb-serial/available.md",
  "./docs/reference/usb-serial/clear-buffer.md",
  "./docs/reference/usb-serial/connect.md",
  "./docs/reference/usb-serial/device-info.md",
  "./docs/reference/usb-serial/disconnect.md",
  "./docs/reference/usb-serial/is-connected.md",
  "./docs/reference/usb-serial/on-data-received.md",
  "./docs/reference/usb-serial/on-line-received.md",
  "./docs/reference/usb-serial/read-buffer.md",
  "./docs/reference/usb-serial/read-line.md",
  "./docs/reference/usb-serial/read-string.md",
  "./docs/reference/usb-serial/read-until.md",
  "./docs/reference/usb-serial/status.md",
  "./docs/reference/usb-serial/write-buffer.md",
  "./docs/reference/usb-serial/write-line.md",
  "./docs/reference/usb-serial/write-number.md",
  "./docs/reference/usb-serial/write-numbers.md",
  "./docs/reference/usb-serial/write-string.md",
  "./docs/reference/usb-serial/write-value.md",
  "./docs/release-tests.md",
  "./docs/release-tests/documentation.md",
  "./docs/release-tests/editor.md",
  "./docs/release-tests/extensions.md",
  "./docs/release-tests/ie.md",
  "./docs/release-tests/md/diff.md",
  "./docs/release-tests/sharing.md",
  "./docs/release-tests/tutorials.md",
  "./docs/release-tests/upgrades.md",
  "./docs/reset.md",
  "./docs/save.md",
  "./docs/share.md",
  "./docs/static/backgrounds/simulator.png",
  "./docs/static/backgrounds/simulator.svg",
  "./docs/static/fonts/Open_Sans/LICENSE.txt",
  "./docs/static/fonts/Open_Sans/OpenSans-Regular.ttf",
  "./docs/static/fonts/Open_Sans/OpenSans-Regular.woff",
  "./docs/static/fonts/Open_Sans/OpenSans-Regular.woff2",
  "./docs/static/fonts/fonts.css",
  "./docs/static/fonts/icons/iconfont.css",
  "./docs/static/fonts/icons/iconfont.eot",
  "./docs/static/fonts/icons/iconfont.svg",
  "./docs/static/fonts/icons/iconfont.ttf",
  "./docs/static/fonts/icons/iconfont.woff",
  "./docs/static/fonts/icons/iconfont.woff2",
  "./docs/static/hero.png",
  "./docs/static/icons/android-chrome-192x192.png",
  "./docs/static/icons/android-chrome-256x256.png",
  "./docs/static/icons/android-chrome-512x512.png",
  "./docs/static/icons/apple-touch-icon.png",
  "./docs/static/icons/blocks.svg",
  "./docs/static/icons/browserconfig.xml",
  "./docs/static/icons/favicon-16x16.png",
  "./docs/static/icons/favicon-32x32.png",
  "./docs/static/icons/favicon.ico",
  "./docs/static/icons/immersive-reader-light.svg",
  "./docs/static/icons/immersive-reader.svg",
  "./docs/static/icons/js.svg",
  "./docs/static/icons/mstile-150x150.png",
  "./docs/static/icons/py.svg",
  "./docs/static/icons/safari-pinned-tab.svg",
  "./docs/static/icons/site.webmanifest",
  "./docs/static/icons/ts-logo-512.svg",
  "./docs/static/packages/broadcast/icon.png",
  "./docs/static/packages/nxt-light-sensor/icon.png",
  "./docs/static/packages/nxt-sound-sensor/icon.png",
  "./docs/static/packages/nxt-touch-sensor/icon.png",
  "./docs/static/packages/storage/icon.png",
  "./docs/static/packages/usb-serial/icon.png",
  "./docs/streaming.md",
  "./docs/support.md",
  "./docs/teachers.md",
  "./docs/testplan.md",
  "./docs/translate.md",
  "./docs/troubleshoot.md",
  "./docs/tutorials.md",
  "./docs/tutorials/brick.md",
  "./docs/tutorials/calibrate-gyro.md",
  "./docs/tutorials/city-shaper.md",
  "./docs/tutorials/city-shaper/crane-mission.md",
  "./docs/tutorials/city-shaper/mission-2.md",
  "./docs/tutorials/city-shaper/robot-1.md",
  "./docs/tutorials/city-shaper/robot-2.md",
  "./docs/tutorials/coast-or-brake.md",
  "./docs/tutorials/color-sensor.md",
  "./docs/tutorials/drifter.md",
  "./docs/tutorials/gyro.md",
  "./docs/tutorials/infrared-sensor.md",
  "./docs/tutorials/line-following.md",
  "./docs/tutorials/make-an-animation.md",
  "./docs/tutorials/motors.md",
  "./docs/tutorials/move-straight-with-gyro.md",
  "./docs/tutorials/move-to-color.md",
  "./docs/tutorials/music-brick.md",
  "./docs/tutorials/object-near.md",
  "./docs/tutorials/pause-on-start.md",
  "./docs/tutorials/pause-until-pressed.md",
  "./docs/tutorials/pivot-turn.md",
  "./docs/tutorials/redlight-greenlight.md",
  "./docs/tutorials/reflected-light-calibration.md",
  "./docs/tutorials/reflected-light-measure.md",
  "./docs/tutorials/run-motors.md",
  "./docs/tutorials/security-alert.md",
  "./docs/tutorials/smooth-turn.md",
  "./docs/tutorials/spin-turn.md",
  "./docs/tutorials/stop-at-object.md",
  "./docs/tutorials/tank-zigzag.md",
  "./docs/tutorials/touch-sensor-values.md",
  "./docs/tutorials/touch-sensor.md",
  "./docs/tutorials/touch-to-run.md",
  "./docs/tutorials/turn-with-gyro.md",
  "./docs/tutorials/turtle.md",
  "./docs/tutorials/ultrasonic-sensor.md",
  "./docs/tutorials/wake-up.md",
  "./docs/tutorials/wall-follower.md",
  "./docs/tutorials/what-animal-am-i.md",
  "./docs/tutorials/what-color.md",
  "./docs/types.md",
  "./docs/types/array.md",
  "./docs/types/boolean.md",
  "./docs/types/function.md",
  "./docs/types/function/call.md",
  "./docs/types/function/define.md",
  "./docs/types/function/return.md",
  "./docs/types/number.md",
  "./docs/types/string.md",
  "./docs/usb.md",
  "./docs/videos.md",
  "./editor.js",
  "./embed.js",
  "./extension.html",
  "./favicon.ico",
  "./fieldeditors.js",
  "./fonts/brand-icons.eot",
  "./fonts/brand-icons.svg",
  "./fonts/brand-icons.ttf",
  "./fonts/brand-icons.woff",
  "./fonts/brand-icons.woff2",
  "./fonts/icons.eot",
  "./fonts/icons.svg",
  "./fonts/icons.ttf",
  "./fonts/icons.woff",
  "./fonts/icons.woff2",
  "./fonts/outline-icons.eot",
  "./fonts/outline-icons.svg",
  "./fonts/outline-icons.ttf",
  "./fonts/outline-icons.woff",
  "./fonts/outline-icons.woff2",
  "./gifjs/README.md",
  "./gifjs/gif.js",
  "./gifjs/gif.worker.js",
  "./github-login.js",
  "./github-tutorials.js",
  "./hexcache/054d42fbf016b95bf5b358c06c320d6de6f21f972fd2f42b202ea5335e0088a3.hex",
  "./hexcache/9aa5528a3e6965216cf9402901c6a2460a188c996a467ff5e56054a20ba3e4bb.hex",
  "./hexcache/c4d2fd794e06485b2e199f975571d8c7d8ffb262faafaf63549afbd6db523f96.hex",
  "./highlight.js/highlight.min.js",
  "./highlight.js/highlight.pack.js",
  "./highlight.js/styles/vs.css",
  "./icons.css",
  "./images/Bars_black.gif",
  "./images/microbit.bw.svg",
  "./images/newblock.png",
  "./images/newblock2.png",
  "./images/newkodu.png",
  "./images/newtypescript.png",
  "./images/newtypescript2.png",
  "./images/newvisualstudiocode.png",
  "./images/windowsstorebag.png",
  "./index.html",
  "./jquery.js",
  "./locales/de/bundled-strings.json",
  "./locales/de/sim-strings.json",
  "./locales/de/strings.json",
  "./locales/de/target-strings.json",
  "./locales/fi/bundled-strings.json",
  "./locales/fi/sim-strings.json",
  "./locales/fi/strings.json",
  "./locales/fi/target-strings.json",
  "./locales/fr/bundled-strings.json",
  "./locales/fr/sim-strings.json",
  "./locales/fr/strings.json",
  "./locales/fr/target-strings.json",
  "./locales/ja/bundled-strings.json",
  "./locales/ja/strings.json",
  "./locales/ja/target-strings.json",
  "./locales/ru/bundled-strings.json",
  "./locales/ru/sim-strings.json",
  "./locales/ru/strings.json",
  "./locales/ru/target-strings.json",
  "./locales/zh-CN/bundled-strings.json",
  "./locales/zh-CN/strings.json",
  "./locales/zh-CN/target-strings.json",
  "./main.js",
  "./marked/LICENSE",
  "./marked/marked.min.js",
  "./monacoworker.js",
  "./multi.html",
  "./music-editor/apple.png",
  "./music-editor/bass-clef.svg",
  "./music-editor/burger.png",
  "./music-editor/cake.png",
  "./music-editor/car.png",
  "./music-editor/cat.png",
  "./music-editor/cherry.png",
  "./music-editor/clam.png",
  "./music-editor/computer.png",
  "./music-editor/crab.png",
  "./music-editor/dog.png",
  "./music-editor/duck.png",
  "./music-editor/egg.png",
  "./music-editor/explosion.png",
  "./music-editor/fish.png",
  "./music-editor/ice-cream.png",
  "./music-editor/lemon.png",
  "./music-editor/snake.png",
  "./music-editor/star.png",
  "./music-editor/strawberry.png",
  "./music-editor/taco.png",
  "./music-editor/treble-clef.svg",
  "./pdf-lib/pdf-lib.min.js",
  "./pwa-offline.js",
  "./pxtapp.js",
  "./pxtasseteditor.js",
  "./pxtcompiler.js",
  "./pxtembed.js",
  "./pxtlib.js",
  "./pxtpy.js",
  "./pxtrcdeps.js",
  "./pxtsim.js",
  "./pxtweb.js",
  "./pxtworker.js",
  "./qrcode/LICENSE",
  "./qrcode/qrcode.min.js",
  "./rtlblockly.css",
  "./rtlsemantic.css",
  "./run.html",
  "./runnerembed.js",
  "./semantic.css",
  "./semantic.js",
  "./sim.js",
  "./sim.webmanifest",
  "./siminstructions.html",
  "./simulator.html",
  "./smoothie/smoothie_compressed.js",
  "./sounds/pop.m4a",
  "./sounds/tutorialnew.m4a",
  "./sounds/tutorialstart.m4a",
  "./static-patches.css",
  "./static-patches.js",
  "./target.js",
  "./targetconfig.json",
  "./targetlight.js",
  "./troubleshoot.html",
  "./tsworker.js",
  "./typescript.js",
  "./vs/base/browser/ui/codiconLabel/codicon/codicon.ttf",
  "./vs/base/worker/workerMain.js",
  "./vs/basic-languages/bat/bat.js",
  "./vs/basic-languages/cpp/cpp.js",
  "./vs/basic-languages/javascript/javascript.js",
  "./vs/basic-languages/markdown/markdown.js",
  "./vs/basic-languages/python/python.js",
  "./vs/basic-languages/typescript/typescript.js",
  "./vs/editor/contrib/quickOpen/browser/symbol-sprite.svg",
  "./vs/editor/contrib/suggest/browser/String_16x.svg",
  "./vs/editor/contrib/suggest/browser/String_inverse_16x.svg",
  "./vs/editor/contrib/suggest/browser/media/String_16x.svg",
  "./vs/editor/contrib/suggest/browser/media/String_inverse_16x.svg",
  "./vs/editor/editor.main.css",
  "./vs/editor/editor.main.js",
  "./vs/editor/editor.main.nls.de.js",
  "./vs/editor/editor.main.nls.es.js",
  "./vs/editor/editor.main.nls.fr.js",
  "./vs/editor/editor.main.nls.hu.js",
  "./vs/editor/editor.main.nls.it.js",
  "./vs/editor/editor.main.nls.ja.js",
  "./vs/editor/editor.main.nls.js",
  "./vs/editor/editor.main.nls.ko.js",
  "./vs/editor/editor.main.nls.pt-br.js",
  "./vs/editor/editor.main.nls.ru.js",
  "./vs/editor/editor.main.nls.tr.js",
  "./vs/editor/editor.main.nls.zh-cn.js",
  "./vs/editor/editor.main.nls.zh-tw.js",
  "./vs/editor/standalone/browser/quickOpen/symbol-sprite.svg",
  "./vs/language/json/jsonMode.js",
  "./vs/language/json/jsonWorker.js",
  "./vs/language/typescript/tsMode.js",
  "./vs/language/typescript/tsWorker.js",
  "./vs/loader.js",
  "./worker.js",
  "./workerConfig.js",
  "./zip.js/zip.min.js"
];
const OPTIONAL_PRECACHE_URLS = [
  "./docs/fll.html",
  "./docs/getting-started.html",
  "./docs/offline.html",
  "./docs/reference.html",
  "./docs/static/MC-LEGO-loader-eyes.gif",
  "./docs/static/Microsoft-logo_rgb_c-gray-square.png",
  "./docs/static/Microsoft-logo_rgb_c-gray.png",
  "./docs/static/Microsoft-logo_rgb_c-white.png",
  "./docs/static/about/blocks-to-js.gif",
  "./docs/static/about/blocks-toolbox.png",
  "./docs/static/about/download-button.png",
  "./docs/static/about/explorer-button.png",
  "./docs/static/about/explorer-view.png",
  "./docs/static/about/help-button.png",
  "./docs/static/about/home-button.png",
  "./docs/static/about/more-settings.png",
  "./docs/static/about/redo-button.png",
  "./docs/static/about/save-project.png",
  "./docs/static/about/share-button.png",
  "./docs/static/about/share-dialog.png",
  "./docs/static/about/undo-button.png",
  "./docs/static/about/zoom-in.png",
  "./docs/static/about/zoom-out.png",
  "./docs/static/avatar.svg",
  "./docs/static/beta/about-experiments.png",
  "./docs/static/beta/beta-card.png",
  "./docs/static/beta/settings-about.png",
  "./docs/static/bluetooth/experimental.png",
  "./docs/static/coding/autonomous-parking/auto-parking-connect.jpg",
  "./docs/static/coding/autonomous-parking/ev3-robot-driving-base.jpg",
  "./docs/static/coding/line-detection/car-road-line.jpg",
  "./docs/static/coding/line-detection/ev3-color-squares.jpg",
  "./docs/static/coding/line-detection/ev3-robot-color-sensor-down.jpg",
  "./docs/static/coding/line-detection/ev3-robot-driving-base.jpg",
  "./docs/static/coding/object-detection/ev3-cuboid.jpg",
  "./docs/static/coding/object-detection/ev3-robot-driving-base.jpg",
  "./docs/static/coding/object-detection/road-deer.jpg",
  "./docs/static/configurations/chrome-version.png",
  "./docs/static/configurations/edge-version.png",
  "./docs/static/configurations/firefox-version.png",
  "./docs/static/configurations/ie-version.png",
  "./docs/static/configurations/osx-version.png",
  "./docs/static/configurations/safari-version.png",
  "./docs/static/configurations/windows-version.png",
  "./docs/static/download/connect.svg",
  "./docs/static/download/firmware.png",
  "./docs/static/download/firmware.svg",
  "./docs/static/download/transfer.svg",
  "./docs/static/embed/blogger.png",
  "./docs/static/embed/squarespace-code.png",
  "./docs/static/embed/squarespace-insert.png",
  "./docs/static/experiments/greenscreen.png",
  "./docs/static/favicon.ico",
  "./docs/static/filelogo.svg",
  "./docs/static/fll/code-js.gif",
  "./docs/static/fll/context-help copy.jpg",
  "./docs/static/fll/context-help.jpg",
  "./docs/static/fll/fll-big.png",
  "./docs/static/fll/fll-logo.png",
  "./docs/static/fll/import-button.jpg",
  "./docs/static/fll/save-project.jpg",
  "./docs/static/fll/share-button.jpg",
  "./docs/static/fll/share-program.gif",
  "./docs/static/fll/share-program.jpg",
  "./docs/static/fll/simulator.gif",
  "./docs/static/getting-started/01_EyesOn_Intro.png",
  "./docs/static/getting-started/02_ApplePickerRobot.jpg",
  "./docs/static/getting-started/02_PowerOn.png",
  "./docs/static/getting-started/03_insert-usb-02.png",
  "./docs/static/getting-started/05_EyesOn.png",
  "./docs/static/getting-started/06_PlugInLargeMotor.png",
  "./docs/static/getting-started/08_WorkingLargeMotor.png",
  "./docs/static/getting-started/09_Connect_Touch.png",
  "./docs/static/getting-started/11_TouchMotorWorking.png",
  "./docs/static/getting-started/12_ConnectColor.png",
  "./docs/static/getting-started/14_ColorSensorWorking.png",
  "./docs/static/getting-started/15_Use-it.jpg",
  "./docs/static/getting-started/EV3_GettingStarted_13.jpg",
  "./docs/static/getting-started/simulate.png",
  "./docs/static/getting-started/try-in-file-manager.png",
  "./docs/static/github/classroom/404.png",
  "./docs/static/github/classroom/addcollaborator.png",
  "./docs/static/github/signup/create-account-link.png",
  "./docs/static/github/signup/create-account-page.png",
  "./docs/static/github/signup/create-account.png",
  "./docs/static/github/signup/email-password.png",
  "./docs/static/github/signup/signin.png",
  "./docs/static/github/signup/username-invalid.png",
  "./docs/static/github/signup/username-valid.png",
  "./docs/static/githubfilelogo.svg",
  "./docs/static/identity/cloud-projects-card.jpg",
  "./docs/static/identity/cloud-save-icon.jpg",
  "./docs/static/identity/cloud-save.jpg",
  "./docs/static/identity/cloud-saved-project.jpg",
  "./docs/static/identity/local-save-project.jpg",
  "./docs/static/identity/login-id.jpg",
  "./docs/static/identity/sign-in-button.jpg",
  "./docs/static/identity/sign-in-dialog.jpg",
  "./docs/static/labview/brake.png",
  "./docs/static/labview/brickimage.png",
  "./docs/static/labview/brickstatuslight.png",
  "./docs/static/labview/ife.png",
  "./docs/static/labview/invertmotor.png",
  "./docs/static/labview/lighttospeed.png",
  "./docs/static/labview/loopinfinite.PNG",
  "./docs/static/labview/motors.png",
  "./docs/static/labview/multipleloops.png",
  "./docs/static/labview/pausefordistance.png",
  "./docs/static/labview/pausefortime.png",
  "./docs/static/labview/pausefortouch.png",
  "./docs/static/labview/random.png",
  "./docs/static/labview/sequencing.png",
  "./docs/static/labview/speedoflight.png",
  "./docs/static/labview/speedoflightvar.png",
  "./docs/static/labview/steer.png",
  "./docs/static/labview/tank.png",
  "./docs/static/labview/unregulatedmotor.png",
  "./docs/static/labview/while.png",
  "./docs/static/lego-logo-white.svg",
  "./docs/static/lego-logo.svg",
  "./docs/static/lego_education_logo.png",
  "./docs/static/lego_education_logo_white.png",
  "./docs/static/lessons/autonomous-parking.png",
  "./docs/static/lessons/common/ev3-driving-base.jpg",
  "./docs/static/lessons/common/ev3-ultrasonic-sensor-driving-base.jpg",
  "./docs/static/lessons/firmware.png",
  "./docs/static/lessons/line-detection.jpg",
  "./docs/static/lessons/line-detection/car-driving.jpg",
  "./docs/static/lessons/line-detection/color-sensor-driving.jpg",
  "./docs/static/lessons/make-a-security-device.png",
  "./docs/static/lessons/make-a-security-gadget/lego-maker-security-detect.jpg",
  "./docs/static/lessons/make-a-security-gadget/lego-maker-security-gadget.jpg",
  "./docs/static/lessons/make-a-security-gadget/three-stock.jpg",
  "./docs/static/lessons/make-a-sound-machine.png",
  "./docs/static/lessons/make-a-sound-machine/lego-maker-sound-machine-1.jpg",
  "./docs/static/lessons/make-a-sound-machine/lego-maker-sound-machine-color-sensor.jpg",
  "./docs/static/lessons/make-a-sound-machine/lego-maker-sound-machine.jpg",
  "./docs/static/lessons/make-a-sound-machine/three-stock.jpg",
  "./docs/static/lessons/make-a-system-that-communicates.png",
  "./docs/static/lessons/make-it-communicate/ev3-color-sensor2.jpg",
  "./docs/static/lessons/make-it-communicate/ev3-frames.jpg",
  "./docs/static/lessons/make-it-communicate/ev3-plus-parts.jpg",
  "./docs/static/lessons/make-it-communicate/ev3-track-rover.jpg",
  "./docs/static/lessons/make-it-communicate/ev3-track-rover2.jpg",
  "./docs/static/lessons/make-it-communicate/ev3-tracks.jpg",
  "./docs/static/lessons/make-it-communicate/hero.png",
  "./docs/static/lessons/make-it-move-without-wheels.png",
  "./docs/static/lessons/make-it-move/hero.png",
  "./docs/static/lessons/make-it-move/locomotion-no-wheels.jpg",
  "./docs/static/lessons/make-it-move/make-it-move-without-wheels.png",
  "./docs/static/lessons/make-it-move/toddle-bot.jpg",
  "./docs/static/lessons/make-it-smarter-and-faster.png",
  "./docs/static/lessons/make-it-smarter/bricks.png",
  "./docs/static/lessons/make-it-smarter/ev3-parts-color-sensor-1.jpg",
  "./docs/static/lessons/make-it-smarter/ev3-parts-frames.jpg",
  "./docs/static/lessons/make-it-smarter/ev3-parts-gyro-sensor.jpg",
  "./docs/static/lessons/make-it-smarter/ev3-parts-jaw.jpg",
  "./docs/static/lessons/make-it-smarter/ev3-parts-leg-1.jpg",
  "./docs/static/lessons/make-it-smarter/ev3-parts-leg-2.jpg",
  "./docs/static/lessons/make-it-smarter/ev3-parts-leg-3.jpg",
  "./docs/static/lessons/make-it-smarter/ev3-parts-touch-sensor.jpg",
  "./docs/static/lessons/make-it-smarter/ev3-parts-ultrasonic-sensor.jpg",
  "./docs/static/lessons/make-it-smarter/insect-bot.jpg",
  "./docs/static/lessons/object-detection.jpg",
  "./docs/static/lessons/try.png",
  "./docs/static/lessons/use.png",
  "./docs/static/loader.svg",
  "./docs/static/loader_back.svg",
  "./docs/static/loader_front.svg",
  "./docs/static/loader_full.svg",
  "./docs/static/logo.square.svg",
  "./docs/static/logo.svg",
  "./docs/static/logo/Microsoft-logo_rgb_c-gray.png",
  "./docs/static/logo/Microsoft_logo_rgb_W-white_D-square.png",
  "./docs/static/logo/Microsoft_logo_rgb_W-white_D.png",
  "./docs/static/logo/social-buttons/google-classroom.png",
  "./docs/static/logo/social-buttons/microsoft-teams.png",
  "./docs/static/maker/design-process-icons/brainstorming.png",
  "./docs/static/maker/design-process-icons/communicate.png",
  "./docs/static/maker/design-process-icons/define-criteria.png",
  "./docs/static/maker/design-process-icons/define-problem.png",
  "./docs/static/maker/design-process-icons/go-make.png",
  "./docs/static/maker/design-process-icons/review-revise.png",
  "./docs/static/maker/movement-detector.png",
  "./docs/static/maker/puppet.png",
  "./docs/static/maker/security-gadget.png",
  "./docs/static/maker/sound-machine.png",
  "./docs/static/maker/sound-of-color.png",
  "./docs/static/music-editor/apple.png",
  "./docs/static/music-editor/bass-clef.svg",
  "./docs/static/music-editor/burger.png",
  "./docs/static/music-editor/cake.png",
  "./docs/static/music-editor/car.png",
  "./docs/static/music-editor/cat.png",
  "./docs/static/music-editor/cherry.png",
  "./docs/static/music-editor/clam.png",
  "./docs/static/music-editor/computer.png",
  "./docs/static/music-editor/crab.png",
  "./docs/static/music-editor/dog.png",
  "./docs/static/music-editor/duck.png",
  "./docs/static/music-editor/egg.png",
  "./docs/static/music-editor/explosion.png",
  "./docs/static/music-editor/fish.png",
  "./docs/static/music-editor/ice-cream.png",
  "./docs/static/music-editor/lemon.png",
  "./docs/static/music-editor/snake.png",
  "./docs/static/music-editor/star.png",
  "./docs/static/music-editor/strawberry.png",
  "./docs/static/music-editor/taco.png",
  "./docs/static/music-editor/treble-clef.svg",
  "./docs/static/orglogowide.png",
  "./docs/static/setup/brickfw.jpg",
  "./docs/static/setup/brickinfo.jpg",
  "./docs/static/setup/ev3-drive-windows.png",
  "./docs/static/teachers/how-to-embed.gif",
  "./docs/static/teachers/how-to-print.gif",
  "./docs/static/teachers/how-to-share.gif",
  "./docs/static/teachers/how-to-snapshot.gif",
  "./docs/static/testfilelogo.svg",
  "./docs/static/tutorials/calibrate-gyro.png",
  "./docs/static/tutorials/city-shaper/robot1.jpg",
  "./docs/static/tutorials/city-shaper/robot2.jpg",
  "./docs/static/tutorials/coast-or-brake.png",
  "./docs/static/tutorials/drifter.png",
  "./docs/static/tutorials/line-following.png",
  "./docs/static/tutorials/line-following/if-then-else-dropdown.png",
  "./docs/static/tutorials/line-following/line-following.gif",
  "./docs/static/tutorials/make-an-animation.png",
  "./docs/static/tutorials/make-an-animation/button-pressed.gif",
  "./docs/static/tutorials/move-straight-with-gyro.png",
  "./docs/static/tutorials/move-to-color.png",
  "./docs/static/tutorials/music-brick.png",
  "./docs/static/tutorials/music-brick/play-tone-dropdown.png",
  "./docs/static/tutorials/music-brick/press-my-buttons.png",
  "./docs/static/tutorials/object-near.png",
  "./docs/static/tutorials/object-near/play-sound-effect-dropdown.png",
  "./docs/static/tutorials/object-near/ultrasonic-near.gif",
  "./docs/static/tutorials/pause-on-start.png",
  "./docs/static/tutorials/pause-until-pressed.png",
  "./docs/static/tutorials/pivot-turn.png",
  "./docs/static/tutorials/redlight-greenlight.png",
  "./docs/static/tutorials/redlight-greenlight/pause-color-sensor-dropdown.png",
  "./docs/static/tutorials/redlight-greenlight/redlight-greenlight.gif",
  "./docs/static/tutorials/reflected-light-calibration.png",
  "./docs/static/tutorials/reflected-light-measure.png",
  "./docs/static/tutorials/run-motors.png",
  "./docs/static/tutorials/run-motors/motor-port-dropdown.png",
  "./docs/static/tutorials/run-motors/on-button-dropdown.png",
  "./docs/static/tutorials/run-motors/run-motor-dropdown.png",
  "./docs/static/tutorials/run-motors/run-motors.gif",
  "./docs/static/tutorials/run-motors/run-speed-field.png",
  "./docs/static/tutorials/security-alert.png",
  "./docs/static/tutorials/security-alert/detect-method-dropdown.png",
  "./docs/static/tutorials/security-alert/play-sound-effect-dropdown.png",
  "./docs/static/tutorials/security-alert/security-alert.gif",
  "./docs/static/tutorials/security-alert/set-status-light-dropdown.png",
  "./docs/static/tutorials/security-alert/show-image-dropdown.png",
  "./docs/static/tutorials/smooth-turn.png",
  "./docs/static/tutorials/spin-turn.png",
  "./docs/static/tutorials/tank-zigzag.png",
  "./docs/static/tutorials/touch-sensor-values.png",
  "./docs/static/tutorials/touch-sensor-values/touch-to-stop.gif",
  "./docs/static/tutorials/touch-to-run.png",
  "./docs/static/tutorials/touch-to-run/on-touch-dropdown.png",
  "./docs/static/tutorials/touch-to-run/touch-to-run.gif",
  "./docs/static/tutorials/turn-with-gyro.png",
  "./docs/static/tutorials/turtle.png",
  "./docs/static/tutorials/wake-up.png",
  "./docs/static/tutorials/wake-up/show-mood-dropdown-1.png",
  "./docs/static/tutorials/wake-up/show-mood-dropdown-2.png",
  "./docs/static/tutorials/wake-up/show-mood.gif",
  "./docs/static/tutorials/wall-follower.png",
  "./docs/static/tutorials/what-animal-am-i.png",
  "./docs/static/tutorials/what-animal-am-i/guess-animal.gif",
  "./docs/static/tutorials/what-animal-am-i/on-button-dropdown.png",
  "./docs/static/tutorials/what-animal-am-i/play-sound-effect-dropdown.png",
  "./docs/static/tutorials/what-animal-am-i/show-image-dropdown.png",
  "./docs/static/tutorials/what-color.png",
  "./docs/static/tutorials/what-color/color-detector.gif",
  "./docs/static/validation/ladybeetle.svg",
  "./docs/troubleshoot.html",
  "./share/index.html"
];
const PRECACHE_CONCURRENCY = 8;

const DisconnectResponse = {
    Disconnected: 0,
    Waiting: 1,
    TimedOut: 2
};

function getScopeUrl() {
    return self.registration ? self.registration.scope : new URL("./", self.location.href).href;
}

function resolveScopeUrl(rel) {
    return new URL(rel, getScopeUrl()).href;
}

async function precacheBatch(cache, urls, opts) {
    const required = !!(opts && opts.required);
    const concurrency = (opts && opts.concurrency) || PRECACHE_CONCURRENCY;
    let index = 0;

    async function worker() {
        while (index < urls.length) {
            const rel = urls[index++];
            const reqUrl = resolveScopeUrl(rel);
            try {
                const resp = await fetch(reqUrl, { cache: "no-cache" });
                if (!resp || !resp.ok) {
                    throw new Error("HTTP " + (resp ? resp.status : "unknown"));
                }
                await cache.put(reqUrl, resp);
            } catch (err) {
                if (required) {
                    throw new Error("Failed to precache required resource " + rel + ": " + err.message);
                }
                console.warn("[SW] Skipping optional precache resource:", rel, err && err.message ? err.message : err);
            }
        }
    }

    const workers = [];
    const count = Math.min(concurrency, Math.max(1, urls.length));
    for (let i = 0; i < count; i++) {
        workers.push(worker());
    }
    await Promise.all(workers);
}

async function findInCache(cache, request, url) {
    let match = await cache.match(request);
    if (match) return match;

    match = await cache.match(request, { ignoreSearch: true });
    if (match) return match;

    const scopeUrl = new URL(getScopeUrl());
    const scopePath = scopeUrl.pathname.endsWith("/") ? scopeUrl.pathname : scopeUrl.pathname + "/";
    const pathname = url.pathname;

    // Directory index normalization: <dir>/ <-> <dir>/index.html
    if (pathname.endsWith("/")) {
        const indexUrl = url.origin + pathname + "index.html";
        match = await cache.match(indexUrl) || await cache.match(indexUrl, { ignoreSearch: true });
        if (match) return match;
    } else if (pathname.endsWith("/index.html")) {
        const dirUrl = url.origin + pathname.slice(0, -"index.html".length);
        match = await cache.match(dirUrl) || await cache.match(dirUrl, { ignoreSearch: true });
        if (match) return match;
    }

    // Static alias normalization: <scope>static/<x> <-> <scope>docs/static/<x>
    if (pathname.startsWith(scopePath + "static/")) {
        const rest = pathname.slice((scopePath + "static/").length);
        const docsStaticUrl = url.origin + scopePath + "docs/static/" + rest;
        match = await cache.match(docsStaticUrl) || await cache.match(docsStaticUrl, { ignoreSearch: true });
        if (match) return match;
    } else if (pathname.startsWith(scopePath + "docs/static/")) {
        const rest = pathname.slice((scopePath + "docs/static/").length);
        const staticUrl = url.origin + scopePath + "static/" + rest;
        match = await cache.match(staticUrl) || await cache.match(staticUrl, { ignoreSearch: true });
        if (match) return match;
    }

    return null;
}

function initWebappServiceWorker() {
    self.addEventListener("install", (event) => {
        event.waitUntil((async () => {
            const cache = await caches.open(CACHE_NAME);
            await precacheBatch(cache, CORE_PRECACHE_URLS, { required: true, concurrency: PRECACHE_CONCURRENCY });
            await precacheBatch(cache, OPTIONAL_PRECACHE_URLS, { required: false, concurrency: PRECACHE_CONCURRENCY });
            await self.skipWaiting();
        })());
    });

    self.addEventListener("activate", (event) => {
        event.waitUntil((async () => {
            const keys = await caches.keys();
            await Promise.all(
                keys
                    .filter((key) => {
                        if (key === CACHE_NAME) return false;
                        return key.startsWith("brickcode-offline-") ||
                            key.startsWith("makecode;") ||
                            key.startsWith("makecode-sim;");
                    })
                    .map((key) => caches.delete(key))
            );
            await self.clients.claim();
            const clients = await self.clients.matchAll({ includeUncontrolled: true });
            for (const client of clients) {
                client.postMessage({
                    type: "serviceworker",
                    state: "activated",
                    cacheName: CACHE_NAME
                });
            }
        })());
    });

    self.addEventListener("fetch", (event) => {
        const request = event.request;
        if (request.method !== "GET") return;

        let url;
        try {
            url = new URL(request.url);
        } catch (e) {
            return;
        }

        const scopeUrl = getScopeUrl();
        if (url.origin !== self.location.origin) return;
        if (!url.href.startsWith(scopeUrl)) return;
        if (url.pathname.endsWith("/serviceworker.js")) return;

        event.respondWith((async () => {
            const cache = await caches.open(CACHE_NAME);
            const cached = await findInCache(cache, request, url);
            if (cached) {
                return cached;
            }

            try {
                const networkResponse = await fetch(request);
                if (networkResponse && networkResponse.ok && networkResponse.type === "basic") {
                    cache.put(request, networkResponse.clone()).catch(() => {});
                }
                return networkResponse;
            } catch (err) {
                if (request.mode === "navigate") {
                    const fallback = await cache.match(resolveScopeUrl("./index.html")) ||
                        await cache.match(resolveScopeUrl("./"));
                    if (fallback) return fallback;
                }
                return new Response("", { status: 503, statusText: "Offline" });
            }
        })());
    });
}

function initWebUSBAndPwaMessages() {
    let lockHolder;
    let pendingLock;
    let pendingDisconnectResolver;
    let pendingStatusResolver;
    let lastGrantTime = 0;
    let lockState = "idle";

    async function broadcast(msg) {
        const clients = await self.clients.matchAll();
        clients.forEach((client) => client.postMessage(msg));
    }

    function requestDisconnect() {
        let timer;
        const waitPromise = new Promise((resolve) => {
            pendingDisconnectResolver = resolve;
            broadcast({
                type: "serviceworker",
                action: "packet-io-lock-disconnect",
                lock: lockHolder
            });
        });
        const timeoutPromise = new Promise((resolve) => {
            timer = setTimeout(() => resolve(DisconnectResponse.TimedOut), 5000);
        });
        return Promise.race([waitPromise, timeoutPromise]).then((res) => {
            clearTimeout(timer);
            pendingDisconnectResolver = undefined;
            return res;
        });
    }

    function checkExistingLock() {
        if (lockHolder) return Promise.resolve(lockHolder);
        let timer;
        const waitPromise = new Promise((resolve) => {
            pendingStatusResolver = resolve;
            broadcast({ type: "serviceworker", action: "packet-io-status" });
        });
        const timeoutPromise = new Promise((resolve) => {
            timer = setTimeout(() => resolve(undefined), 1000);
        });
        return Promise.race([waitPromise, timeoutPromise]).then((res) => {
            clearTimeout(timer);
            pendingStatusResolver = undefined;
            return res;
        });
    }

    function delay(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    self.addEventListener("message", async (event) => {
        const data = event.data;
        if (!data) return;

        if (data.type === "pwa" && data.action === "get-status") {
            const payload = {
                type: "pwa",
                state: "ready",
                cacheName: CACHE_NAME
            };
            if (event.source && typeof event.source.postMessage === "function") {
                event.source.postMessage(payload);
            } else {
                await broadcast(payload);
            }
            return;
        }

        if (data.type !== "serviceworkerclient") return;

        if (data.action === "request-packet-io-lock") {
            if (!lockHolder) {
                lockHolder = await checkExistingLock();
            }
            if (lockState === "granting") {
                await broadcast({
                    type: "serviceworker",
                    action: "packet-io-lock-granted",
                    granted: false,
                    lock: data.lock
                });
                return;
            }
            const elapsed = Date.now() - lastGrantTime;
            pendingLock = data.lock;
            if (elapsed < 4000) {
                lockState = "waiting";
                await delay(4000 - elapsed);
            }
            if (pendingLock !== data.lock) {
                await broadcast({
                    type: "serviceworker",
                    action: "packet-io-lock-granted",
                    granted: false,
                    lock: data.lock
                });
                return;
            }
            lockState = "granting";
            if (lockHolder) {
                let res;
                do {
                    res = await requestDisconnect();
                    if (res === DisconnectResponse.Waiting) {
                        await delay(1000);
                    }
                } while (res === DisconnectResponse.Waiting);
            }
            lockHolder = data.lock;
            await broadcast({
                type: "serviceworker",
                action: "packet-io-lock-granted",
                granted: true,
                lock: data.lock
            });
            lastGrantTime = Date.now();
            lockState = "idle";
        } else if (data.action === "release-packet-io-lock") {
            lockHolder = undefined;
            if (pendingDisconnectResolver) {
                pendingDisconnectResolver(DisconnectResponse.Disconnected);
            }
        } else if (data.action === "packet-io-lock-disconnect") {
            if (data.didDisconnect) {
                lockHolder = undefined;
            }
            if (pendingDisconnectResolver) {
                pendingDisconnectResolver(
                    data.didDisconnect ? DisconnectResponse.Disconnected : DisconnectResponse.Waiting
                );
            }
        } else if (data.action === "packet-io-supported") {
            await broadcast({
                type: "serviceworker",
                action: "packet-io-supported",
                supported: true
            });
        } else if (data.action === "packet-io-status") {
            if (data.hasLock && pendingStatusResolver) {
                pendingStatusResolver(data.lock);
            }
        }
    });
}

initWebappServiceWorker();
initWebUSBAndPwaMessages();
