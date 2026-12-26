"""Build the native-architecture seccomp filter applied by bwrap before exec.

Docker masks parts of procfs. Leave procfs out of the task entirely and prevent
nested namespace creation/joining at syscall level. libseccomp rejects foreign
ABIs. clone3 gets ENOSYS so glibc can fall back to filtered clone for threads.
"""
import ctypes as c
import errno
import sys

lib = c.CDLL("libseccomp.so.2")
lib.seccomp_init.argtypes = [c.c_uint32]
lib.seccomp_init.restype = c.c_void_p
lib.seccomp_syscall_resolve_name.argtypes = [c.c_char_p]
lib.seccomp_export_bpf.argtypes = [c.c_void_p, c.c_int]
lib.seccomp_release.argtypes = [c.c_void_p]


class Comparison(c.Structure):
    _fields_ = [("arg", c.c_uint), ("op", c.c_int),
                ("mask", c.c_uint64), ("value", c.c_uint64)]


lib.seccomp_rule_add_array.argtypes = [
    c.c_void_p, c.c_uint32, c.c_int, c.c_uint, c.POINTER(Comparison)]
ALLOW = 0x7fff0000
ERRNO = 0x00050000
MASKED_EQ = 7
ctx = lib.seccomp_init(ALLOW)
if not ctx:
    raise RuntimeError("seccomp_init failed")


def deny(name, error=errno.EPERM, flag=None):
    syscall = lib.seccomp_syscall_resolve_name(name.encode())
    cmp = Comparison(0, MASKED_EQ, flag, flag) if flag else None
    if syscall < 0 or lib.seccomp_rule_add_array(
            ctx, ERRNO | error, syscall, int(bool(flag)), c.byref(cmp) if cmp else None):
        raise RuntimeError(f"Cannot restrict {name}")


try:
    for name in ("unshare", "setns", "mount", "umount2", "pivot_root"):
        deny(name)
    deny("clone3", errno.ENOSYS)
    # CLONE_NEWNS, NEWCGROUP, NEWUTS, NEWIPC, NEWUSER, NEWPID, NEWNET
    for bit in (17, 25, 26, 27, 28, 29, 30):
        deny("clone", flag=1 << bit)
    if lib.seccomp_export_bpf(ctx, sys.stdout.fileno()):
        raise RuntimeError("Cannot export render filter")
finally:
    lib.seccomp_release(ctx)
