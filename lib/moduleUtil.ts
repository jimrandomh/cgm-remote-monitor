
// Given an object and a function, return a callable object, ie, an object with the
// same fields as the given object, which can also be called as a function.
export function callableObject<ObjT extends {}, FnT extends Function>(obj: ObjT, fn: FnT): ObjT & FnT {
  const callable = fn.bind(null) as ObjT & FnT;
  Object.assign(callable, obj);
  return callable;
}
