export const lesson = {
  id: "python-environments",
  title: "Virtual Environments and Dependency Management",
  prerequisites: [
    "In 2.1 you ran a saved script from its working directory and inspected its exit status. Revisit how a shell launches Python.",
    "From 2.3, trace an import, call a function and follow a generator as it yields results. The first exercises here use only the standard library."
  ],
  objectives: [
    "Prove which interpreter runs a ticket report and which interpreter receives a package installation.",
    "Solve overlapping release constraints by hand and follow a resolver when its first choice fails.",
    "Read distribution metadata, verify a set of exact versions and diagnose an import that loads the wrong file.",
    "Collect compatible packages, reproduce the environment without an index and explain the limits of that evidence."
  ],
  html: String.raw`
<h2 id="env-interpreters">Find the Python that actually runs the job</h2>
<p>The shift report works from your editor. The scheduled job stops at <code>import pandas</code> with <code>ModuleNotFoundError</code>. Your terminal says the package is already installed. Until you can explain both observations, the team has no report for this shift. Changing the calculation will have no effect because the program never reached it.</p>
<p>A <strong>dependency</strong> is something your program needs in order to work. Python supplies modules such as <code>sys</code> in its standard library. The upcoming reporting lessons also require three separately installed libraries. NumPy computes with arrays of numbers, pandas works with tables and Matplotlib draws charts. Two projects may need incompatible releases of the same library. A <strong>virtual environment</strong> gives each project its own installation directory for these packages. It uses a base Python installation and normally excludes packages installed only in the base installation. It still runs as you and shares the host's files and operating system.</p>
<pre><code>Base Python 3.14
  ├── report/.venv/bin/python   → report/.venv/.../site-packages  → pandas
  └── archive/.venv/bin/python  → archive/.venv/.../site-packages → no pandas</code></pre>
<p>Both branches can print the same Python version. The directories called <code>site-packages</code> hold separately installed code. Following the first path lets the report find pandas. Following the second can produce our error even if the script is identical. The base interpreter, the environment and the directory containing your script are three separate choices.</p>
<h3>Make a disposable project environment</h3>
<p>Create a new working folder called <code>shift-lab</code> and open a terminal there. Save <a href="./examples/phase-02/environment_check.py" download>environment_check.py</a>, <a href="./examples/phase-02/test_environment.py" download>test_environment.py</a>, <a href="./examples/phase-02/requirements.txt" download>requirements.txt</a> and <a href="./examples/phase-02/requirements-lock.txt" download>requirements-lock.txt</a> together in this folder. Keep these files outside the virtual environment. Start with an installation of CPython, the usual Python implementation, that includes <code>venv</code> and can set up pip. The supplied package set targets CPython 3.14.4 on 64-bit x86 Linux. Other platforms need compatible builds and separate verification.</p>
<p>On macOS or Linux using bash or zsh, run these commands. Use the full path to your chosen Python 3.14 executable if it has a different name.</p>
<pre><code>python3.14 --version
python3.14 -m venv .venv
source .venv/bin/activate</code></pre>
<p>On Windows with the Python launcher, run these commands in PowerShell.</p>
<pre><code>py -3.14 --version
py -3.14 -m venv .venv
.\.venv\Scripts\Activate.ps1</code></pre>
<p><code>-m</code> asks the chosen interpreter to run a module. Here <code>venv</code> creates the directory, writes <code>pyvenv.cfg</code> with the base installation details, prepares an interpreter and ordinarily installs pip, Python's package installer. If creation reports a missing <code>venv</code> or <code>ensurepip</code>, follow your Python distributor's instructions for installing its virtual environment support. Check that creation succeeded before going further.</p>
<p>Activation puts the environment's executable directory first on this shell's <code>PATH</code>, the list of places the shell searches for commands. You can skip activation, including when a PowerShell policy prevents running the activation script. Replace the leading <code>python</code> in the next commands with <code>./.venv/bin/python</code> on macOS or Linux, or <code>.\.venv\Scripts\python.exe</code> on Windows. These paths work from <code>shift-lab</code>. For a scheduled job, point it to the absolute path of that executable. <a href="https://docs.python.org/3.14/library/venv.html">Python's environment creation and activation guide</a></p>
<pre><code>python -c "import sys; print(sys.executable); print(sys.prefix); print(sys.base_prefix)"
python -m pip --version
python -m unittest -v test_environment</code></pre>
<p><code>-c</code> runs the quoted Python statements. For a project at <code>/work/shift-lab</code> and a base under <code>/usr</code>, the first command might print the following.</p>
<pre><code>/work/shift-lab/.venv/bin/python
/work/shift-lab/.venv
/usr</code></pre>
<p>Read the lines in order. The first is the executable. The second is this interpreter's installation prefix, the root for its environment. The third identifies the base. The two prefixes differ, so this is a virtual environment. Check the actual path too. Another project would also show different prefixes. The pip command should report pip inside the same environment. A bare <code>pip</code> can belong to another Python. The last command runs four tests of the checker, including failure cases, even before the reporting libraries are installed.</p>
<p>Repeat the executable check inside the failing job or notebook. A notebook's kernel is the process running its Python code. Changing the shell after that process starts cannot switch its interpreter. Select the intended interpreter in the editor or scheduler and restart the job. Keep using the project interpreter for the rest of the lesson. To leave an activated shell environment when finished, use <code>deactivate</code>. Its files remain available for the next run.</p>

<h2 id="env-resolution">Find a compatible set of releases</h2>
<p>Your application names its <strong>direct dependencies</strong>. A library can in turn need another library, a <strong>transitive dependency</strong> of your application. The family of packages and their requirements forms a graph. Each arrow below means “requires”. The names are fictional and each release number is a whole number for this exercise.</p>
<pre><code>Report ──→ Reader 1 ──→ Engine &gt;=2,&lt;5
       └─→ Chart  3 ──→ Engine &gt;=3,&lt;6

Offered Engine releases     1   2   3   4   5
Allowed by Reader           –   ✓   ✓   ✓   –
Allowed by Chart            –   –   ✓   ✓   ✓
Allowed by both             –   –   ✓   ✓   –</code></pre>
<p>Read <code>&gt;=2</code> as “at least 2” and <code>&lt;5</code> as “strictly below 5”. The comma requires both conditions. Start with 1, 2, 3, 4, 5. Reader removes 1 and 5, leaving 2, 3, 4. Chart removes 2 from that list, leaving 3 and 4. This overlap, the <strong>intersection</strong>, contains two offered releases. If only 2 and 5 were available, even this pair of compatible ranges would yield zero choices.</p>
<p>Run the same calculation in Python. The function implements the filter from <code>environment_check.py</code>. Save this small experiment as <code>resolve_demo.py</code> and run <code>python resolve_demo.py</code>.</p>
<pre><code>def candidates(releases, minimum, stop):
    if minimum &gt;= stop:
        return []
    return [r for r in releases if minimum &lt;= r &lt; stop]

offered = [1, 2, 3, 4, 5]
reader = candidates(offered, 2, 5)
print(reader)
print(candidates(reader, 3, 6))
print(candidates(reader, 5, 7))</code></pre>
<p>An empty or reversed interval returns an empty list. Otherwise a release survives when it passes both comparisons. Each step preserves the rule that every remaining release satisfies all filters so far. Expect <code>[2, 3, 4]</code>, then <code>[3, 4]</code>, then <code>[]</code>. The last line models a different Chart release demanding at least 5. No Reader-compatible release can reach 5. With <em>n</em> offered releases, a single pass checks at most <em>n</em> entries and stores at most <em>n</em> survivors. Time and extra space both grow at most linearly for this filter.</p>
<h3>What the installer must do beyond filtering</h3>
<p>Suppose the report accepts Chart 3 or 4. Chart 4 needs Engine at least 5 but below 7. Trying Chart 4 first produces that empty list. A <strong>resolver</strong> chooses versions for the entire graph. It can undo the Chart 4 choice and try Chart 3, restoring the choices 3 and 4 for Engine. This is <strong>backtracking</strong>. When pip examines several releases, it may be reading the requirements each would add. Repeated choices across many packages can make this search far more expensive than one filter. If Chart 4 is fixed, the conflict is real. Reconsider a direct dependency, test a compatible release or keep two genuinely independent jobs in separate environments. Ignoring the dependency check leaves the disagreement in place. <a href="https://pip.pypa.io/en/stable/topics/dependency-resolution/">How pip resolves conflicts</a></p>
<p>Real releases use components. For ordinary releases, <code>2.10</code> comes after <code>2.9</code> because their first components are both 2 and 10 exceeds 9. Decimal arithmetic or comparing strings can give the wrong answer. The library requirements file contains <code>numpy&gt;=2.5,&lt;2.6</code>. Release 2.5.5 meets both conditions and 2.6.0 fails the second. Let packaging tools handle pre-releases, platform conditions and other version rules. <a href="https://packaging.python.org/en/latest/specifications/version-specifiers/">Python version comparisons</a></p>

<h2 id="env-pins">Separate the allowed versions from the tested versions</h2>
<p>A <strong>distribution</strong> is an installable project release. Two engineers installing the same ranges a month apart can get different packages. A new release in the allowed interval or a change in one of its dependencies can change the result. Keep a record of both the policy and the build that passed.</p>
<table>
<caption>Reproducing the tested report environment</caption>
<thead><tr><th scope="col">Record</th><th scope="col">Question answered</th><th scope="col">Evidence in this project</th></tr></thead>
<tbody>
<tr><td>requirements.txt</td><td>What may a new build choose directly?</td><td>Three ranges for NumPy, pandas and Matplotlib.</td></tr>
<tr><td>requirements-lock.txt</td><td>Which releases should this build reproduce?</td><td>Twelve exact versions including nine additional dependencies. An exact requirement such as numpy==2.5.5 is a pin.</td></tr>
<tr><td>Build notes</td><td>Where did it work?</td><td>Record Python and pip versions, platform, processor architecture, code revision and test results.</td></tr>
</tbody>
</table>
<p>A lock file captures a resolution for use on another run. Our text file is a simple pinned snapshot for one target. Richer lock formats can also specify conditions, filenames and expected file hashes. A hash is a short value calculated from a file's bytes that can be compared with a trusted record to detect a change. The twelve pins alone cannot establish which exact files were used.</p>
<p>With internet access and a compatible target, use pip to install the reviewed snapshot in the new environment. <code>-r</code> reads requirements from the named file. <code>--only-binary=:all:</code> asks for ready-to-install archives called wheels for every distribution. Stop if pip cannot find a compatible wheel. Check the Python version, platform and package source before changing requirements.</p>
<pre><code>python -m pip install --only-binary=:all: -r requirements-lock.txt
python -m pip check
python environment_check.py requirements-lock.txt</code></pre>
<p>A successful <a href="https://pip.pypa.io/en/stable/cli/pip_check/">pip check</a> reports no broken requirements among installed distributions. This check can pass in an empty project environment. It only knows what installed packages declare. The final command checks our list too. Expect <code>Virtual environment: True</code>, library paths inside the intended environment and <code>12/12 pins match</code>.</p>
<h3>Trace the checker</h3>
<p>A distribution’s <strong>metadata</strong> describes the project, including its name, version and any declared dependencies. Run this in a Python file next to the checker to inspect pandas and compare a small fictional snapshot.</p>
<pre><code>from importlib import metadata
from environment_check import differences

print(metadata.version("pandas"))
print(metadata.requires("pandas"))
pins = {"reader": "1", "engine": "4"}
installed = {"reader": "1", "engine": "3"}
print(list(differences(pins, installed.__getitem__)))</code></pre>
<p>The first result should be <code>3.1.2</code>. The requirements list can be long. A condition after a semicolon can restrict a requirement to a platform, a Python version or an optional feature. Read that condition before concluding something is missing. <a href="https://docs.python.org/3.14/library/importlib.metadata.html">Python's distribution metadata API</a></p>
<p>Find the two NumPy requirements near the top of this release's metadata. One applies below Python 3.14, the other at 3.14 or above. On Python 3.14 the second one requires NumPy at least 2.3.3. Combine this with our direct requirement of at least 2.5 and below 2.6. The stricter minimum is 2.5, so the project range stays the same. Now check the snapshot. Its 2.5.5 satisfies both the project and pandas. A new pandas release could change this calculation even if our own code stays the same.</p>
<p>The final line supplies a lookup function. Calling <code>installed.__getitem__("engine")</code> reads <code>installed["engine"]</code>. The first pair matches, so the generator yields nothing for Reader. The second differs and the printed list is <code>['engine: expected 4, found 3']</code>. There are 2 pins minus 1 discrepancy, leaving 1 match. This dictionary example includes both names. For an absent distribution the real metadata function raises <code>PackageNotFoundError</code>, which the checker converts to the word <code>missing</code>. An ordinary missing dictionary key would instead raise <code>KeyError</code>. The test supplies a lookup with the real missing-package behaviour.</p>
<p>Read <code>read_pins</code> in the download. It skips blank and comment lines, checks the entire line against a text pattern and accepts only a name, two equals signs and numeric release components. It lowercases names and collapses runs of dots, underscores or hyphens into one hyphen to catch duplicate spellings such as <code>Shift_Clock</code> and <code>shift-clock</code>. See the <a href="https://packaging.python.org/en/latest/specifications/name-normalization/">name normalisation rules</a>. This deliberately narrow checker compares version text exactly, so even <code>1.0</code> and <code>1.0.0</code> would differ. Leave general requirement parsing to pip. An extra package outside the list is invisible to this comparison. The script exits with 0 on matching pins, 1 on discrepancies or 2 on an unreadable or malformed snapshot.</p>
<p>When updating a project, create a fresh environment and resolve from the ranges with <code>python -m pip install --only-binary=:all: -r requirements.txt</code>. Inspect <code>python -m pip freeze</code> to see installed versions. A shared development environment can include unrelated packages. Review the differences, retain the previous release, test the candidate and repeat the clean build before promoting new pins. <a href="https://pip.pypa.io/en/stable/cli/pip_freeze/">What freeze records</a></p>

<h2 id="env-imports">Follow the import to the file</h2>
<p>Now a report shows twelve matches but raises <code>AttributeError</code> at <code>pandas.DataFrame</code>. A distribution name identifies installed metadata. An <strong>import name</strong> tells Python what code to load. Sometimes they even have different spellings. The <code>pillow</code> distribution supplies the <code>PIL</code> package. Check project documentation before deciding what to install.</p>
<p>Save the following as <code>probe.py</code> beside the failing report and run <code>python probe.py</code> with its interpreter. Use a fresh process so a prior import in memory cannot hide a changed path.</p>
<pre><code>import sys
from importlib import metadata, util

print(sys.executable)
print(sys.path)
print(metadata.version("pandas"))
spec = util.find_spec("pandas")
print(spec.origin if spec else "unavailable")</code></pre>
<p>For an ordinary file-based import, Python normally searches the script directory before the environment's installed packages. Suppose <code>sys.path</code> starts with <code>/work/shift-lab</code> and the candidate origin is <code>/work/shift-lab/pandas.py</code>. A local file is hiding the installed library. This is called <strong>shadowing</strong>. Rename your own file to a distinctive project name and repeat the probe in a fresh process. Expect an origin ending in <code>site-packages/pandas/__init__.py</code> for the installed package on Linux. <a href="https://docs.python.org/3.14/library/sys_path_init.html">Module search paths</a> and <a href="https://docs.python.org/3.14/library/importlib.html#importlib.util.find_spec">finding an import candidate</a></p>
<p>Use the evidence to choose your next action.</p>
<ul>
<li>If the metadata lookup raises <code>PackageNotFoundError</code>, check the executable and the installation for this distribution. The exception stops this short probe. Run the checker to see the remaining diagnostics.</li>
<li>If the expected metadata exists but no import candidate appears, verify the import spelling and the files in this environment. Try a clean rebuild. If the origin is local, investigate shadowing first.</li>
<li>If the candidate is in the expected directory, execute the import and a tiny operation. <code>find_spec</code> for this top-level name locates a candidate without proving its code can run. A dependency of the library itself may be missing, or a compiled component may fail to load. Read the full traceback, including the exact failing module, before deciding which package is at fault.</li>
</ul>
<pre><code>python -c "import pandas as pd; print(pd.__file__); print(pd.DataFrame({'wait': [2, 8]}).shape)"</code></pre>
<p>The table has two observations and one column called wait. Its shape, written as rows then columns, should be <code>(2, 1)</code>. You now have evidence about loading and one operation. The report's own tests still need to check the numbers.</p>

<h2 id="env-offline">Rebuild the next shift without a package index</h2>
<p>A branch office must prepare reports during internet outages. A package index is a service listing releases and their files. A file of version numbers provides no package bytes. Prepare the archives while connected, then test a build in a <em>different, empty</em> environment. Reusing the development environment can hide a missing archive because pip can keep a package that is already installed.</p>
<pre><code>Connected machine                    Matching offline machine
pins → pip download → wheels/  ──→  wheels/ + pins → fresh environment
code + known test inputs       ──→  tests → compare expected output</code></pre>
<p>First use the working project interpreter. Choose a new directory for the files. This local collection of wheels is sometimes called a wheelhouse.</p>
<pre><code>python -m pip download --dest wheels --only-binary=:all: -r requirements-lock.txt</code></pre>
<p><a href="https://pip.pypa.io/en/stable/cli/pip_download/">pip download</a> collects archives for the current target by default. <code>--dest</code> names the destination. Wheel filenames carry compatibility information. For instance, the ending <code>cp314-cp314-win_amd64.whl</code> identifies CPython 3.14, its binary interface and 64-bit x86 Windows. The interface describes how compiled code interacts with Python. This wheel cannot serve a Linux machine. Some pure Python wheels work on many targets. Prepare and test each target separately. Keep the archives with their approved hashes, requirements files, project code, test fixtures and build notes. Provide a matching Python installation with working <code>venv</code> and pip on the offline machine too. Copying the environment directory can break the absolute interpreter paths stored in its scripts. <a href="https://pip.pypa.io/en/stable/topics/repeatable-installs/">Repeatable installs and platform limits</a></p>
<p>Simulate the offline machine in the same project folder. Choose an unused <code>.replay</code> directory. On macOS or Linux, run these commands. On Windows replace <code>python3.14</code> with <code>py -3.14</code> and each <code>./.replay/bin/python</code> with <code>.\.replay\Scripts\python.exe</code>. Use the explicit interpreter throughout so a still-active project shell cannot accidentally provide the evidence.</p>
<pre><code>python3.14 -m venv .replay
./.replay/bin/python -m pip install --no-index --find-links=./wheels --no-cache-dir --only-binary=:all: -r requirements-lock.txt
./.replay/bin/python -m pip check
./.replay/bin/python environment_check.py requirements-lock.txt
./.replay/bin/python -m unittest -v test_environment
./.replay/bin/python -c "import numpy, pandas, matplotlib; print(sum([2, 8]), numpy.sum([2, 8]))"</code></pre>
<p><code>--no-index</code> disables package indexes. <code>--find-links</code> points at our local directory, and <code>--no-cache-dir</code> avoids using pip's stored downloads. We use plain named pins and a local path. Disabling indexes alone would still allow an explicit web address in a requirements file. Test with the network disconnected before claiming an offline build. <a href="https://pip.pypa.io/en/stable/cli/pip_install/">Installation options</a></p>
<p>Check the path for <code>.replay</code>, then look for twelve matches and four passing tests. The small import test should print <code>10 10</code> because both sums add 2 and 8 minutes. A difference between these results would stop the rollout. As you build the report, add its end-to-end fixture and expected totals to this check. Keep the working environment available until the new build passes. In later lessons, <code>python</code> refers to the verified project interpreter.</p>

<h2 id="env-practice">Revision and practice</h2>
<p>For a failed build, ask which releases and files can coexist. For a failed run, trace the executable, installed release, import origin and actual operation in order. To reproduce success, record the target and exact versions, preserve the compatible files and start clean.</p>
<ol>
<li>With one project environment activated, run the explicit replay interpreter. Predict which prefix and executable it prints. Repeat in a new shell without activation. Explain any difference.</li>
<li>Two clients need a shared parser. Releases 1, 3, 4, 6 and 7 are available. The clients require at least 2 but below 7, and at least 4 but below 6. List each filter result by hand and use <code>candidates</code> to check. Add a test for the case where only releases 3 and 6 are available.</li>
<li>In a copy of the snapshot, change the expected pandas version to 3.1.1, leaving the installed 3.1.2 alone. Predict the mismatch count and exit status. Then append <code>PANDAS==3.1.2</code> to that copy. Explain the new result.</li>
<li>In a new scratch folder place a copy of <code>probe.py</code> next to an empty file you create named <code>pandas.py</code>. Use the project interpreter to run the probe, record its output, rename the empty file, then repeat. Which evidence changed?</li>
<li>Plan a test that would expose one missing wheel before the branch office loses internet access. Explain why one successful import on your laptop is insufficient.</li>
</ol>
<details><summary>Compare with the worked checks</summary>
<p>1. Both runs use the replay executable because you supplied its path directly. In each run, <code>sys.prefix</code> should point to <code>.replay</code> and <code>sys.base_prefix</code> to the underlying installation. Changing shells could alter what the short command <code>python</code> means.</p>
<p>2. The first filter leaves 3, 4 and 6. The second leaves just 4. Inside the test class, try the following method.</p>
<pre><code>def test_offered_gap(self):
    first = candidates([3, 6], 2, 7)
    self.assertEqual(candidates(first, 4, 6), [])</code></pre>
<p>Both available numbers survive the first pass. The second rejects 3 as too small and 6 at the exclusive upper boundary. Save your edit and rerun the test command. Expect five tests after this addition.</p>
<p>3. One discrepancy gives 12 − 1 = 11 matches and status 1. After appending the duplicate, the parser recognises both spellings as one project and exits with 2 before comparing releases.</p>
<p>4. The first origin should be your empty file. The second should be the installed package. The metadata version and interpreter should stay the same. A persistent notebook may need a restart to clear an earlier import.</p>
<p>5. A complete answer names the target, the deliberate fault, the expected failure and a successful recovery. Copy the wheel directory without the required NumPy archive. With no index, no cache and an empty environment on a matching machine, installation should fail to find that release. Restore the archive, create another fresh environment and repeat the full checks. An existing installation could have satisfied the missing requirement and concealed the fault.</p>
</details>
`
};
