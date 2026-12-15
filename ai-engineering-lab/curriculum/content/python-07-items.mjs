export function addItems({ concept, choice, truth, number }) {
  const interpreter = concept("env-interpreters", "Interpreter selection and installation",
    "If /jobs/.venv/bin/python runs the report, ask /jobs/.venv/bin/python -m pip --version where it loads pip. A result under /jobs/.venv supports the intended pairing. Confirm sys.executable in the report itself.");
  interpreter("scheduler", choice("Your shell uses /shift/.venv/bin/python. The scheduler prints /usr/bin/python and cannot find a library installed only in the shift environment. Which change uses the existing installation?", 2, [
    ["Change the scheduler's working directory to /shift.", "Finding the script and selecting the interpreter are separate decisions."],
    ["Set the scheduler's interpreter to /shift/.venv/bin/python.", "That executable uses the project's installation."],
    ["Activate the environment again in your terminal.", "A separate scheduled process need not inherit this terminal's settings."]
  ], "Follow sys.executable in the process that fails. Here the scheduler selected the base installation.", { difficulty: "beginner", scenarioType: "debugging" }));
  interpreter("pair", choice("The lab forbids changing the system installation. The bare pip command resolves to /usr/bin/pip. Which command installs the snapshot into a standard virtual environment at /srv/shift with its own pip?", 3, [
    ["pip install -r requirements-lock.txt", "This shell finds the system pip."],
    ["/usr/bin/python -m pip install -r requirements-lock.txt", "This selects the system interpreter explicitly."],
    ["/srv/shift/bin/python -m pip install -r requirements-lock.txt", "The interpreter in /srv/shift runs its pip module."]
  ], "The executable before -m determines which Python starts. Verify its pip path before installing."));
  interpreter("prefix", { ...number("Each tuple lists sys.prefix followed by sys.base_prefix for a different worker. How many workers are using a virtual environment?", 2,
    "The first and third pairs differ. The middle pair has the same path twice, so the count is 1 + 0 + 1 = 2."),
    code: "[('/jobs/red', '/usr'), ('/usr', '/usr'), ('/jobs/blue', '/usr')]" });
  interpreter("powershell", choice("PowerShell blocks the activation script. From the project folder, how can you run probe.py with the existing local .venv without changing policy?", 1, [
    [".\\.venv\\Scripts\\python.exe probe.py", "This explicitly selects the environment interpreter."],
    ["py -3.14 -m venv probe.py", "The venv module would treat a script name as the environment destination."],
    ["python probe.py", "This leaves interpreter selection to a shell where activation failed."]
  ], "Activation only changes shell behaviour. An explicit executable path also selects a working environment."));
  interpreter("kernel", truth("A notebook kernel starts from the archive environment. Activating the report environment in a separate terminal changes sys.executable in the running kernel.", false,
    "Activation changes the shell used to run the command.", "The existing kernel keeps its interpreter.",
    "Select the report interpreter for the notebook, restart its kernel and verify the path inside the notebook."));
  interpreter("split", choice("A trainer requires a library below 3. A separate reporting program requires the same library at 4 or later. They exchange files and run independently. Which design satisfies both?", 3, [
    ["Install 4 once and give each import a different alias.", "An alias binds a name after import. It does not change the release."],
    ["Use different working directories with the same environment and installation.", "Both still see the same installed release."],
    ["Build separate environments and invoke each program with the corresponding interpreter.", "The two processes can use independent installations."]
  ], "No release is both below 3 and at least 4. The file interface allows different processes to satisfy different requirements.", { scenarioType: "design" }));
  interpreter("identity", choice("An incident log says Python 3.14 and sys.prefix != sys.base_prefix is True. Three projects use that version in separate environments. Which additional observations identify the selected environment? Select all that apply.", [1, 3], [
    ["The full sys.executable path inside the failed run.", "It identifies the executable used for that run."],
    ["The value of sys.base_prefix shared by all three.", "All three can use the same base."],
    ["The full sys.prefix compared with the expected project environment path.", "This identifies which environment root is active."],
    ["The word .venv in a different shell prompt.", "Many projects use the same local directory name."]
  ], "A Boolean confirms the presence of a virtual environment. Compare actual paths to identify it.", { difficulty: "advanced", scenarioType: "debugging" }));

  const resolution = concept("env-resolution", "Version ranges and dependency resolution",
    "Take offered releases [1, 2, 4, 6]. A requirement >=2,<6 leaves [2, 4]. A second >=3,<7 keeps only 4. A valid release must be offered and satisfy every bound.");
  function countChoices(id, offered, low, high, otherLow, otherHigh, difficulty) {
    const first = offered.filter(v => low <= v && v < high);
    const shared = first.filter(v => otherLow <= v && v < otherHigh);
    resolution(id, {
      ...number("The archive offers Engine releases " + offered.join(", ") + ". Reader requires >=" + low + ",<" + high +
        " and Chart requires >=" + otherLow + ",<" + otherHigh + ". How many offered releases satisfy both?",
      shared.length, "Reader keeps [" + first.join(", ") + "]. Applying Chart's bounds to those leaves [" +
        shared.join(", ") + "]. Count the remaining entries to get " + shared.length + ".",
      "Enter a whole number of releases", "Trace the inclusive lower and exclusive upper bounds in order."),
      difficulty
    });
  }
  countChoices("engine", [1, 2, 3, 5, 6], 2, 6, 3, 7, "beginner");
  resolution("backtrack", choice("A report accepts Table 1 or 2. Table 2 requires Core >=5, Table 1 requires Core >=3,<5 and a fixed plugin requires Core ==4. All named versions are available. What should a resolver do after trying Table 2?", 2, [
    ["Keep Table 2 with Core 4.", "The chosen Core fails Table 2's minimum."],
    ["Revisit Table and choose Table 1 with Core 4.", "Four is both at least three and below five. The plugin's pin also holds."],
    ["Declare failure as soon as Table 2 conflicts.", "There is a second permitted choice for Table."]
  ], "Backtracking revises a tentative choice. The older Table leaves one release satisfying both clients.", { scenarioType: "design" }));
  countChoices("gap", [2, 6, 8, 9], 2, 6, 4, 9, "intermediate");
  resolution("components", choice("A package accepts ordinary versions >=2.9,<2.11. Which archived releases qualify? Select all that apply.", [2, 3], [
    ["2.8.9", "Its second component is below 9."],
    ["2.9.0", "It meets the inclusive lower boundary."],
    ["2.10.1", "The component 10 lies between 9 and 11."],
    ["2.11.0", "It reaches the excluded upper boundary."]
  ], "Compare the components in order. Minor release 10 follows minor release 9."));
  resolution("retry", truth("One fixed dependency requires Theme >=4 and another requires Theme <4. With these same requirements and one shared installation, retrying the download after a network repair can solve this conflict.", false,
    "No value passes both comparisons.", "More available files cannot make an empty intersection nonempty.",
    "The requirements disagree at 4. Look for a compatible dependency release or separate independent workloads."));
  countChoices("edge", [1, 4, 5, 8, 10], 4, 8, 1, 5, "intermediate");
  resolution("coupled", choice("An application can choose Renderer 1 or 2. Both need Core. Renderer 1 requires Core <4 and Renderer 2 requires Core >=5. A fixed importer requires Core >=4,<5. Core 3, 4 and 5 are offered. What should the release owner report?", 1, [
    ["No offered renderer works with the fixed importer.", "The importer permits only 4. Both renderer requirements exclude it."],
    ["Resolve with Renderer 2 and Core 5.", "The importer excludes 5."],
    ["Resolve with Renderer 1 and Core 4.", "The strict upper limit excludes 4 from Renderer 1."]
  ], "Filter the Core releases using the importer first. Check the resulting 4 against each branch before changing any pins.", { difficulty: "professional", scenarioType: "design" }));

  const pins = concept("env-pins", "Pins, metadata and verification limits",
    "For approved A==1 and B==3, installed A==1 and B==2 give one match and one discrepancy. A third unrelated installation changes neither count. Check declared dependency compatibility separately with python -m pip check.");
  pins("count", number("The snapshot lists twelve distinct distributions. Two are absent and three others have a different version. The environment also has two unrelated packages. How many pins does the checker report as matches?", 7,
    "Start with 12. Remove 2 absent entries to get 10, then 3 mismatches to get 7. The checker only visits listed names."));
  pins("drift", choice("Two clean builds use identical direct version ranges. A required helper now has a newer compatible release. How can the team preserve the versions that passed the earlier tests?", 1, [
    ["Keep the verified direct and transitive pins with the tested platform details.", "This records the helper release too."],
    ["Pin only the direct libraries and resolve the helper again each time.", "The helper may change within its permitted range."],
    ["Save just the application source and Python version.", "Neither records the resolved library versions."]
  ], "Walk every dependency edge. A helper release can change while its parent stays fixed.", { scenarioType: "design" }));
  pins("empty", truth("A new environment contains pip and none of the report packages. A successful pip check can still be consistent with this observation.", true,
    "Installed packages can have fully satisfied requirements even when the whole application stack is absent.", "pip check does not read the report's external snapshot.",
    "Check declared installed dependencies and compare against the expected list. Each supplies different evidence."));
  pins("duplicate", { ...number("A snapshot contains these two lines. What exit status does environment_check.py return when the listed project is installed at 1.0?", 2,
    "Both names reduce to shift-clock. This is a duplicate entry, so parsing stops with status 2 before comparing versions.", "Enter an integer exit status"),
    code: "Shift_Clock==1.0\nshift-clock==1.0", difficulty: "intermediate", scenarioType: "debugging" });
  pins("strict", choice("A fixture expects Clock==1.0. The metadata lookup returns the text 1.0.0. Which result follows from the lab checker's exact text comparison?", 3, [
    ["A match because these releases compare equally under ordinary package version rules.", "The checker compares strings directly."],
    ["An input error because the installed value has three components.", "Three numeric components are allowed."],
    ["A discrepancy because the two strings differ.", "The second string includes another dot and zero."]
  ], "Use the exercise's stated comparison rule. A general package resolver has richer version semantics.", { scenarioType: "debugging" }));
  pins("freeze", choice("Your development environment also contains unrelated notebook tools. How should a reviewer evaluate a proposed snapshot made from pip freeze? Select all that apply.", [1, 2, 4], [
    ["Rebuild from declared inputs in an empty environment.", "This tests whether the proposed dependencies can be derived independently."],
    ["Review differences and rerun the report fixture.", "A version change deserves a behaviour check."],
    ["Assume every frozen package is necessary for the report.", "The inventory also includes unrelated tools."],
    ["Keep the previous working pins until the replacement passes.", "The previous build gives a recovery option."]
  ], "An installation inventory includes whatever was present. Reconstruct the report environment before deciding which changes to release.", { difficulty: "professional", scenarioType: "design" }));
  pins("extras", choice("The metadata for a chart tool lists an additional package with a condition that applies only to a Windows build. Your Linux release has no such package. Which review decision follows from that line alone?", 2, [
    ["Reject Linux because every listed requirement must always be installed.", "The condition restricts when the requirement applies."],
    ["Treat that line as inactive on this target and verify any other requirements separately.", "The target does not satisfy the Windows condition."],
    ["Remove the package from every Windows snapshot too.", "A Windows installation can activate the condition."]
  ], "Evaluate the condition on the intended target before counting missing dependencies.", { difficulty: "advanced" }));

  const imports = concept("env-imports", "Installed metadata and import origins",
    "A pandas version of 3.1.2 and a module origin of /work/pandas.py can coexist. The distribution metadata comes from the installation while the script directory supplies a different module. Rename the local file, restart and inspect the origin again.");
  imports("shadow", choice("The report at /jobs/report.py cannot find DataFrame. The metadata version is correct, but find_spec('pandas').origin points at /jobs/pandas.py, a scratch file you created. What should you try first?", 3, [
    ["Install the same release again into site-packages.", "The earlier local file can still be selected."],
    ["Rename the variable holding the table.", "Variable spelling cannot change which module supplied the class."],
    ["Rename your scratch file, then run the probe in a new process.", "This removes the competing name and avoids an earlier cached import."]
  ], "The local file is shadowing the intended package. Check the new origin before retrying the report.", { difficulty: "beginner", scenarioType: "debugging" }));
  imports("candidate", choice("find_spec locates an installed chart package, but importing it fails while loading a compiled component. Which observations help isolate the failure? Select all that apply.", [1, 3], [
    ["The traceback and the name of the failing component.", "The outer package may have loaded only partway."],
    ["The chart title passed to a later drawing call.", "No drawing call has run."],
    ["The interpreter version, target platform and package builds.", "A compiled component must be compatible with this runtime."]
  ], "A located candidate and a successful load are separate checks. Trace the first actual load failure.", { difficulty: "advanced", scenarioType: "debugging" }));
  imports("spelling", choice("Pillow's documentation specifies import PIL. The code tries import pillow and fails, although the distribution metadata for pillow is present. What is the next focused check?", 1, [
    ["Run import PIL in the same interpreter and inspect its file.", "The documented import name may differ from the distribution name."],
    ["Install a project named PIL based only on the import spelling.", "The known provider is already identified as Pillow."],
    ["Rename the local environment to PIL.", "The directory name cannot supply a package binding."]
  ], "Ask metadata about a distribution and Python's importer about a module name."));
  imports("state", truth("A long-running notebook already imported a local package under the name pandas. Renaming the file on disk guarantees that the next ordinary import pandas in that kernel loads the installed package.", false,
    "The process can reuse the module already in memory.", "A name change on disk leaves earlier in-memory state possible.",
    "Repeat the operation in a fresh kernel and print the new origin."));
  imports("nested", choice("A traceback begins in report.py at import charts and ends in charts/__init__.py at import palette with ModuleNotFoundError for palette. Which conclusion fits the evidence?", 2, [
    ["Python never found charts.", "It began executing the charts package."],
    ["The failing lookup occurred inside charts. Inspect its palette requirement and search path.", "The nested import names the dependency to investigate."],
    ["The report's input CSV is missing.", "This traceback shows module loading, with no input file access."]
  ], "Locate the innermost failing operation before changing the installation.", { scenarioType: "debugging" }));
  imports("metadata", choice("The installed distribution check raises PackageNotFoundError for a name, but an import using that same spelling succeeds. Which explanation is consistent with both observations?", 3, [
    ["Successful imports always require matching distribution metadata.", "Python can load an ordinary local module."],
    ["The successful import ensures the package is the approved release.", "An import alone supplies no such version proof."],
    ["A local module supplies code without any installed distribution of that name.", "The import search can locate source files separately from distribution records."]
  ], "Inspect the origin and ask which distribution, if any, provides that code.", { difficulty: "advanced", scenarioType: "debugging" }));
  imports("gate", choice("A team needs to prove its reporting process uses the intended installed library and can construct one known table. Which check supplies both pieces of evidence?", 1, [
    ["Run the report interpreter, verify the imported file path, then build the fixture and check its shape.", "This checks load origin and a real operation in the relevant process."],
    ["Compare the distribution version to the snapshot.", "A local module can still hide the installed code."],
    ["Locate the candidate with find_spec and stop.", "The operation has yet to execute."]
  ], "A release check should exercise exactly the behaviour being claimed, including which code ran.", { difficulty: "professional", scenarioType: "design" }));

  const offline = concept("env-offline", "Offline rebuilds and compatible wheels",
    "If a clean build needs three wheels and the local directory has two, the third is missing even when the developer can import all three. Try a fresh environment with --no-index, --no-cache-dir and --find-links pointing at that directory.");
  offline("bundle", choice("A branch office has Python and pip but no internet. You sent only the project files and pinned requirements. What is missing for a clean installation of the third-party stack?", 2, [
    ["Another copy of the pinned requirements with a new filename.", "A second list supplies no package bytes."],
    ["Compatible local archives for every required distribution, including indirect dependencies.", "pip needs files from which to install the listed releases."],
    ["An activated shell on the developer's computer.", "That shell has no effect on the branch machine."]
  ], "Reproduce the list and the actual artifacts on the intended target.", { difficulty: "beginner" }));
  offline("mask", choice("A developer removes the only NumPy wheel from a test directory but a supposedly offline installation still succeeds in the working environment. How can you test whether the directory alone suffices? Select all that apply.", [1, 3], [
    ["Start in a fresh environment with no report libraries.", "A preinstalled NumPy could satisfy the pin."],
    ["Keep the working environment and verify that importing NumPy still succeeds.", "The existing installation conceals the missing file."],
    ["Disconnect the network and use only the test directory, with the index and cache disabled.", "This removes alternative sources for the missing file."]
  ], "Control both initial state and available package sources. A missing required archive should make a clean build fail.", { scenarioType: "design" }));
  offline("platform", truth("A downloaded wheel ends in cp314-cp314-win_amd64.whl. The target uses CPython 3.14 on 64-bit x86 Linux. Matching the Python version and processor makes this wheel suitable for the target.", false,
    "The file targets Windows.", "The target operating system is also a compatibility requirement.",
    "Prepare a Linux-compatible wheel for the intended Python and processor, then validate it on that platform."));
  offline("command", choice("A fresh target has no index access. All required wheels are in ./bundle and the plain named pins are in pins.txt. Which command both excludes indexes and supplies that directory?", 3, [
    ["python -m pip install --no-index -r pins.txt", "This command omits the wheel directory."],
    ["python -m pip install --find-links=./bundle -r pins.txt", "Adding a source leaves indexes enabled."],
    ["python -m pip install --no-index --find-links=./bundle -r pins.txt", "This disables index searches and supplies the local location."]
  ], "Use both source selection and index exclusion. Test from an empty environment without network access."));
  offline("hash", choice("The new archive and the approved archive carry the same release number but their file hashes differ. What does the release record establish?", 1, [
    ["The files differ. Verify the intended target build and provenance before promotion.", "A release can supply several files. A changed hash requires investigation."],
    ["The files must be identical because the version matches.", "Version text does not identify a specific sequence of bytes."],
    ["The new archive must be defective.", "A different build can be legitimate. The hash alone gives no explanation."]
  ], "Compare the actual artifact with the trusted record for the target. Investigate a mismatch before relying on it.", { difficulty: "professional", scenarioType: "design" }));
  offline("move", choice("A copied environment's command still refers to an executable in the old home folder. What is a durable repair on a matching offline machine?", 2, [
    ["Change only the current working directory.", "The broken path is absolute."],
    ["Create a new environment at its destination and install from the verified local bundle.", "Installation prepares scripts for the new interpreter path."],
    ["Edit only the shell prompt to show the new folder.", "Prompt text cannot repair a stored path."]
  ], "Treat the environment as disposable. Preserve inputs and reproduce the installation at the destination.", { scenarioType: "debugging" }));
  offline("url", truth("An engineer changes one named pin to an explicit HTTPS download address. Adding --no-index by itself guarantees that this requirement will be installed without any network access.", false,
    "A direct address can still point to a remote resource.", "Index exclusion and blocking every network request are different operations.",
    "Inspect the actual requirements, supply every archive locally and prove the rebuild with networking unavailable."));
}
