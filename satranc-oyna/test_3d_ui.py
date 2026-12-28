# V9 changed the acceptance criterion: play mode is explicitly selected before each match and locked.
# Run the new two-client/arena/resume/mobile acceptance tests in the same QA port format.
import runpy
runpy.run_path("test_v9_modes.py",run_name="__main__")
