(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // lib/handoff-manifest.js
  var require_handoff_manifest = __commonJS({
    "lib/handoff-manifest.js"(exports, module) {
      "use strict";
      var HOST_COMMANDS = [
        { command: "hostpair host install --projects-dir <projects-dir>", description: "Install host tooling and optionally create the projects directory.", mutating: true },
        { command: "hostpair host install --agent chatgpt --projects-dir <projects-dir>", description: "Install a ChatGPT host and optionally create the projects directory.", mutating: true },
        { command: "hostpair host install --agent claude --projects-dir <projects-dir>", description: "Install a Claude host and optionally create the projects directory.", mutating: true },
        { command: "hostpair host install --config <case-file.json>", description: "Install the host from a local case file.", mutating: true },
        { command: "hostpair host validate --projects-dir <projects-dir>", description: "Check host tooling and print the connection card.", mutating: false },
        { command: "hostpair host validate --agent chatgpt --projects-dir <projects-dir>", description: "Check a ChatGPT host and print the connection card.", mutating: false },
        { command: "hostpair host validate --agent claude --projects-dir <projects-dir>", description: "Check a Claude host and print the connection card.", mutating: false },
        { command: "hostpair host share --path <remote-path>", description: "Write a client config with one remote project path.", mutating: true },
        { command: "hostpair host share --agent chatgpt --path <remote-path>", description: "Write a ChatGPT client config with one remote project path.", mutating: true },
        { command: "hostpair host share --agent claude --path <remote-path>", description: "Write a Claude client config with one remote project path.", mutating: true },
        { command: "hostpair host share --ui", description: "Open the host share UI and write the client config.", mutating: true },
        { command: "codex login", description: "Sign in to ChatGPT on the host", mutating: true, performer: "human" },
        { command: "claude", description: "Sign in to Claude Code on the host", mutating: true, performer: "human" }
      ];
      var CLIENT_COMMANDS = [
        { command: "hostpair client install", description: "Install client SSH tooling on this workstation.", mutating: true },
        { command: "hostpair client validate", description: "Check client tooling on this workstation.", mutating: false },
        { command: "hostpair connect --config hostpair-client.json", description: "Connect with the client file from the host.", mutating: true },
        { command: "hostpair connect --config hostpair-client.json --path <remote-path>", description: "Connect with the client file and choose one remote project path.", mutating: true },
        { command: "hostpair connect --config hostpair-client.json --open-cursor", description: "Connect with the client file and open the remote folder in Cursor.", mutating: true },
        { command: "hostpair connect --config hostpair-client.json --open-code", description: "Connect with the client file and open the remote folder in VS Code.", mutating: true },
        { command: "hostpair connect user@host --path <remote-path>", description: "Connect to the host and open the remote project path.", mutating: true },
        { command: "hostpair connect user@host --agent chatgpt --path <remote-path>", description: "Connect to a ChatGPT host and open the remote project path.", mutating: true },
        { command: "hostpair connect user@host --agent claude --path <remote-path>", description: "Connect to a Claude host and open the remote project path.", mutating: true }
      ];
      var SHARE_COMMANDS = [
        { command: "hostpair host share --path <remote-path>", description: "Write a client config with one remote project path.", mutating: true },
        { command: "hostpair host share --ui", description: "Open the host share UI and write the client config.", mutating: true }
      ];
      function commandNames(commands) {
        return commands.map((item) => item.command);
      }
      function clientCommandsFor(useCase) {
        const id = String(useCase || "").trim().toLowerCase();
        if (!id || id === "share") return CLIENT_COMMANDS;
        return CLIENT_COMMANDS.filter((item) => {
          const command = item.command;
          if (command.includes("--open-cursor")) return id === "ssh";
          if (command.includes("--open-code")) return id === "chatgpt" || id === "claude";
          if (command.includes("--agent chatgpt")) return id === "chatgpt";
          if (command.includes("--agent claude")) return id === "claude";
          if (command === "hostpair connect user@host --path <remote-path>") return id === "ssh";
          return true;
        });
      }
      var hostpairManifest2 = {
        appId: "hostpair",
        appName: "HostPair",
        version: "2.3.0",
        defaultTransport: "cli",
        cliTools: [
          {
            id: "hostpair-cli",
            binary: "hostpair",
            description: "Pair an SSH host with clients so they can work on projects that stay on the host.",
            authHint: "Stay on the machine in front of the person. Use the SSH user, host, and remote project paths from this record.",
            commands: [...HOST_COMMANDS, ...CLIENT_COMMANDS]
          }
        ],
        entities: {
          "host-setup": {
            displayName: "Host setup",
            cliToolIds: ["hostpair-cli"],
            cliCommands: commandNames(HOST_COMMANDS),
            agentGuidelines: [
              "Stay on the host machine.",
              "Use only the host commands for this setup.",
              "Share the remote project paths, then leave the client file for the host person to send.",
              "Do not run client install or connect commands.",
              "Do not invent host names, users, or paths."
            ],
            requiredPolicyTier: "OPERATE"
          },
          "client-connect": {
            displayName: "Client connection",
            cliToolIds: ["hostpair-cli"],
            cliCommands: commandNames(CLIENT_COMMANDS),
            agentGuidelines: [
              "Stay on the client workstation.",
              "Use the client file from the host person when it is available.",
              "If the file lists several remote project paths, choose one with --path.",
              "Use the remote editor named on this client guide.",
              "Do not sign in to ChatGPT or Claude on the client workstation.",
              "Do not run host install or host share commands.",
              "Do not invent host names, users, or paths."
            ],
            requiredPolicyTier: "OPERATE"
          },
          share: {
            displayName: "Client config",
            cliToolIds: ["hostpair-cli"],
            cliCommands: commandNames(SHARE_COMMANDS),
            agentGuidelines: [
              "Stay on the host.",
              "Write the client file with the SSH user, connect host, agent, and remote project paths on this screen.",
              "Keep every remote project path that is currently listed.",
              "Do not invent host names, users, or paths.",
              "Do not run client install or connect commands."
            ],
            requiredPolicyTier: "OPERATE"
          }
        }
      };
      function commandsForKind2(kind, useCase) {
        if (kind === "host-setup") return commandNames(HOST_COMMANDS);
        if (kind === "client-connect") return commandNames(clientCommandsFor(useCase));
        if (kind === "share") return commandNames(SHARE_COMMANDS);
        return [];
      }
      function commandsForRole(role) {
        if (role === "host") return commandsForKind2("host-setup");
        if (role === "client") return commandsForKind2("client-connect");
        if (role === "share") return commandsForKind2("share");
        return [];
      }
      module.exports = {
        hostpairManifest: hostpairManifest2,
        HOST_COMMANDS,
        CLIENT_COMMANDS,
        SHARE_COMMANDS,
        commandsForKind: commandsForKind2,
        commandsForRole,
        clientCommandsFor
      };
    }
  });

  // node_modules/@x12i/handoff-client/dist/types.js
  var HandoffClientError = class extends Error {
    constructor(code, message, status = 400) {
      super(message);
      __publicField(this, "code");
      __publicField(this, "status");
      __publicField(this, "name", "HandoffClientError");
      this.code = code;
      this.status = status;
    }
  };

  // node_modules/@x12i/handoff-client/dist/ids.js
  function randomId(prefix) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    let hex = "";
    for (const byte of bytes)
      hex += byte.toString(16).padStart(2, "0");
    return `${prefix}_${hex}`;
  }

  // node_modules/zod/v3/external.js
  var external_exports = {};
  __export(external_exports, {
    BRAND: () => BRAND,
    DIRTY: () => DIRTY,
    EMPTY_PATH: () => EMPTY_PATH,
    INVALID: () => INVALID,
    NEVER: () => NEVER,
    OK: () => OK,
    ParseStatus: () => ParseStatus,
    Schema: () => ZodType,
    ZodAny: () => ZodAny,
    ZodArray: () => ZodArray,
    ZodBigInt: () => ZodBigInt,
    ZodBoolean: () => ZodBoolean,
    ZodBranded: () => ZodBranded,
    ZodCatch: () => ZodCatch,
    ZodDate: () => ZodDate,
    ZodDefault: () => ZodDefault,
    ZodDiscriminatedUnion: () => ZodDiscriminatedUnion,
    ZodEffects: () => ZodEffects,
    ZodEnum: () => ZodEnum,
    ZodError: () => ZodError,
    ZodFirstPartyTypeKind: () => ZodFirstPartyTypeKind,
    ZodFunction: () => ZodFunction,
    ZodIntersection: () => ZodIntersection,
    ZodIssueCode: () => ZodIssueCode,
    ZodLazy: () => ZodLazy,
    ZodLiteral: () => ZodLiteral,
    ZodMap: () => ZodMap,
    ZodNaN: () => ZodNaN,
    ZodNativeEnum: () => ZodNativeEnum,
    ZodNever: () => ZodNever,
    ZodNull: () => ZodNull,
    ZodNullable: () => ZodNullable,
    ZodNumber: () => ZodNumber,
    ZodObject: () => ZodObject,
    ZodOptional: () => ZodOptional,
    ZodParsedType: () => ZodParsedType,
    ZodPipeline: () => ZodPipeline,
    ZodPromise: () => ZodPromise,
    ZodReadonly: () => ZodReadonly,
    ZodRecord: () => ZodRecord,
    ZodSchema: () => ZodType,
    ZodSet: () => ZodSet,
    ZodString: () => ZodString,
    ZodSymbol: () => ZodSymbol,
    ZodTransformer: () => ZodEffects,
    ZodTuple: () => ZodTuple,
    ZodType: () => ZodType,
    ZodUndefined: () => ZodUndefined,
    ZodUnion: () => ZodUnion,
    ZodUnknown: () => ZodUnknown,
    ZodVoid: () => ZodVoid,
    addIssueToContext: () => addIssueToContext,
    any: () => anyType,
    array: () => arrayType,
    bigint: () => bigIntType,
    boolean: () => booleanType,
    coerce: () => coerce,
    custom: () => custom,
    date: () => dateType,
    datetimeRegex: () => datetimeRegex,
    defaultErrorMap: () => en_default,
    discriminatedUnion: () => discriminatedUnionType,
    effect: () => effectsType,
    enum: () => enumType,
    function: () => functionType,
    getErrorMap: () => getErrorMap,
    getParsedType: () => getParsedType,
    instanceof: () => instanceOfType,
    intersection: () => intersectionType,
    isAborted: () => isAborted,
    isAsync: () => isAsync,
    isDirty: () => isDirty,
    isValid: () => isValid,
    late: () => late,
    lazy: () => lazyType,
    literal: () => literalType,
    makeIssue: () => makeIssue,
    map: () => mapType,
    nan: () => nanType,
    nativeEnum: () => nativeEnumType,
    never: () => neverType,
    null: () => nullType,
    nullable: () => nullableType,
    number: () => numberType,
    object: () => objectType,
    objectUtil: () => objectUtil,
    oboolean: () => oboolean,
    onumber: () => onumber,
    optional: () => optionalType,
    ostring: () => ostring,
    pipeline: () => pipelineType,
    preprocess: () => preprocessType,
    promise: () => promiseType,
    quotelessJson: () => quotelessJson,
    record: () => recordType,
    set: () => setType,
    setErrorMap: () => setErrorMap,
    strictObject: () => strictObjectType,
    string: () => stringType,
    symbol: () => symbolType,
    transformer: () => effectsType,
    tuple: () => tupleType,
    undefined: () => undefinedType,
    union: () => unionType,
    unknown: () => unknownType,
    util: () => util,
    void: () => voidType
  });

  // node_modules/zod/v3/helpers/util.js
  var util;
  (function(util2) {
    util2.assertEqual = (_) => {
    };
    function assertIs(_arg) {
    }
    util2.assertIs = assertIs;
    function assertNever(_x) {
      throw new Error();
    }
    util2.assertNever = assertNever;
    util2.arrayToEnum = (items) => {
      const obj = {};
      for (const item of items) {
        obj[item] = item;
      }
      return obj;
    };
    util2.getValidEnumValues = (obj) => {
      const validKeys = util2.objectKeys(obj).filter((k) => typeof obj[obj[k]] !== "number");
      const filtered = {};
      for (const k of validKeys) {
        filtered[k] = obj[k];
      }
      return util2.objectValues(filtered);
    };
    util2.objectValues = (obj) => {
      return util2.objectKeys(obj).map(function(e) {
        return obj[e];
      });
    };
    util2.objectKeys = typeof Object.keys === "function" ? (obj) => Object.keys(obj) : (object) => {
      const keys = [];
      for (const key in object) {
        if (Object.prototype.hasOwnProperty.call(object, key)) {
          keys.push(key);
        }
      }
      return keys;
    };
    util2.find = (arr, checker) => {
      for (const item of arr) {
        if (checker(item))
          return item;
      }
      return void 0;
    };
    util2.isInteger = typeof Number.isInteger === "function" ? (val) => Number.isInteger(val) : (val) => typeof val === "number" && Number.isFinite(val) && Math.floor(val) === val;
    function joinValues(array, separator = " | ") {
      return array.map((val) => typeof val === "string" ? `'${val}'` : val).join(separator);
    }
    util2.joinValues = joinValues;
    util2.jsonStringifyReplacer = (_, value) => {
      if (typeof value === "bigint") {
        return value.toString();
      }
      return value;
    };
  })(util || (util = {}));
  var objectUtil;
  (function(objectUtil2) {
    objectUtil2.mergeShapes = (first, second) => {
      return {
        ...first,
        ...second
        // second overwrites first
      };
    };
  })(objectUtil || (objectUtil = {}));
  var ZodParsedType = util.arrayToEnum([
    "string",
    "nan",
    "number",
    "integer",
    "float",
    "boolean",
    "date",
    "bigint",
    "symbol",
    "function",
    "undefined",
    "null",
    "array",
    "object",
    "unknown",
    "promise",
    "void",
    "never",
    "map",
    "set"
  ]);
  var getParsedType = (data) => {
    const t = typeof data;
    switch (t) {
      case "undefined":
        return ZodParsedType.undefined;
      case "string":
        return ZodParsedType.string;
      case "number":
        return Number.isNaN(data) ? ZodParsedType.nan : ZodParsedType.number;
      case "boolean":
        return ZodParsedType.boolean;
      case "function":
        return ZodParsedType.function;
      case "bigint":
        return ZodParsedType.bigint;
      case "symbol":
        return ZodParsedType.symbol;
      case "object":
        if (Array.isArray(data)) {
          return ZodParsedType.array;
        }
        if (data === null) {
          return ZodParsedType.null;
        }
        if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") {
          return ZodParsedType.promise;
        }
        if (typeof Map !== "undefined" && data instanceof Map) {
          return ZodParsedType.map;
        }
        if (typeof Set !== "undefined" && data instanceof Set) {
          return ZodParsedType.set;
        }
        if (typeof Date !== "undefined" && data instanceof Date) {
          return ZodParsedType.date;
        }
        return ZodParsedType.object;
      default:
        return ZodParsedType.unknown;
    }
  };

  // node_modules/zod/v3/ZodError.js
  var ZodIssueCode = util.arrayToEnum([
    "invalid_type",
    "invalid_literal",
    "custom",
    "invalid_union",
    "invalid_union_discriminator",
    "invalid_enum_value",
    "unrecognized_keys",
    "invalid_arguments",
    "invalid_return_type",
    "invalid_date",
    "invalid_string",
    "too_small",
    "too_big",
    "invalid_intersection_types",
    "not_multiple_of",
    "not_finite"
  ]);
  var quotelessJson = (obj) => {
    const json = JSON.stringify(obj, null, 2);
    return json.replace(/"([^"]+)":/g, "$1:");
  };
  var ZodError = class _ZodError extends Error {
    get errors() {
      return this.issues;
    }
    constructor(issues) {
      super();
      this.issues = [];
      this.addIssue = (sub) => {
        this.issues = [...this.issues, sub];
      };
      this.addIssues = (subs = []) => {
        this.issues = [...this.issues, ...subs];
      };
      const actualProto = new.target.prototype;
      if (Object.setPrototypeOf) {
        Object.setPrototypeOf(this, actualProto);
      } else {
        this.__proto__ = actualProto;
      }
      this.name = "ZodError";
      this.issues = issues;
    }
    format(_mapper) {
      const mapper = _mapper || function(issue) {
        return issue.message;
      };
      const fieldErrors = { _errors: [] };
      const processError = (error) => {
        for (const issue of error.issues) {
          if (issue.code === "invalid_union") {
            issue.unionErrors.map(processError);
          } else if (issue.code === "invalid_return_type") {
            processError(issue.returnTypeError);
          } else if (issue.code === "invalid_arguments") {
            processError(issue.argumentsError);
          } else if (issue.path.length === 0) {
            fieldErrors._errors.push(mapper(issue));
          } else {
            let curr = fieldErrors;
            let i = 0;
            while (i < issue.path.length) {
              const el = issue.path[i];
              const terminal = i === issue.path.length - 1;
              if (!terminal) {
                curr[el] = curr[el] || { _errors: [] };
              } else {
                curr[el] = curr[el] || { _errors: [] };
                curr[el]._errors.push(mapper(issue));
              }
              curr = curr[el];
              i++;
            }
          }
        }
      };
      processError(this);
      return fieldErrors;
    }
    static assert(value) {
      if (!(value instanceof _ZodError)) {
        throw new Error(`Not a ZodError: ${value}`);
      }
    }
    toString() {
      return this.message;
    }
    get message() {
      return JSON.stringify(this.issues, util.jsonStringifyReplacer, 2);
    }
    get isEmpty() {
      return this.issues.length === 0;
    }
    flatten(mapper = (issue) => issue.message) {
      const fieldErrors = {};
      const formErrors = [];
      for (const sub of this.issues) {
        if (sub.path.length > 0) {
          const firstEl = sub.path[0];
          fieldErrors[firstEl] = fieldErrors[firstEl] || [];
          fieldErrors[firstEl].push(mapper(sub));
        } else {
          formErrors.push(mapper(sub));
        }
      }
      return { formErrors, fieldErrors };
    }
    get formErrors() {
      return this.flatten();
    }
  };
  ZodError.create = (issues) => {
    const error = new ZodError(issues);
    return error;
  };

  // node_modules/zod/v3/locales/en.js
  var errorMap = (issue, _ctx) => {
    let message;
    switch (issue.code) {
      case ZodIssueCode.invalid_type:
        if (issue.received === ZodParsedType.undefined) {
          message = "Required";
        } else {
          message = `Expected ${issue.expected}, received ${issue.received}`;
        }
        break;
      case ZodIssueCode.invalid_literal:
        message = `Invalid literal value, expected ${JSON.stringify(issue.expected, util.jsonStringifyReplacer)}`;
        break;
      case ZodIssueCode.unrecognized_keys:
        message = `Unrecognized key(s) in object: ${util.joinValues(issue.keys, ", ")}`;
        break;
      case ZodIssueCode.invalid_union:
        message = `Invalid input`;
        break;
      case ZodIssueCode.invalid_union_discriminator:
        message = `Invalid discriminator value. Expected ${util.joinValues(issue.options)}`;
        break;
      case ZodIssueCode.invalid_enum_value:
        message = `Invalid enum value. Expected ${util.joinValues(issue.options)}, received '${issue.received}'`;
        break;
      case ZodIssueCode.invalid_arguments:
        message = `Invalid function arguments`;
        break;
      case ZodIssueCode.invalid_return_type:
        message = `Invalid function return type`;
        break;
      case ZodIssueCode.invalid_date:
        message = `Invalid date`;
        break;
      case ZodIssueCode.invalid_string:
        if (typeof issue.validation === "object") {
          if ("includes" in issue.validation) {
            message = `Invalid input: must include "${issue.validation.includes}"`;
            if (typeof issue.validation.position === "number") {
              message = `${message} at one or more positions greater than or equal to ${issue.validation.position}`;
            }
          } else if ("startsWith" in issue.validation) {
            message = `Invalid input: must start with "${issue.validation.startsWith}"`;
          } else if ("endsWith" in issue.validation) {
            message = `Invalid input: must end with "${issue.validation.endsWith}"`;
          } else {
            util.assertNever(issue.validation);
          }
        } else if (issue.validation !== "regex") {
          message = `Invalid ${issue.validation}`;
        } else {
          message = "Invalid";
        }
        break;
      case ZodIssueCode.too_small:
        if (issue.type === "array")
          message = `Array must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `more than`} ${issue.minimum} element(s)`;
        else if (issue.type === "string")
          message = `String must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `over`} ${issue.minimum} character(s)`;
        else if (issue.type === "number")
          message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
        else if (issue.type === "bigint")
          message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
        else if (issue.type === "date")
          message = `Date must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${new Date(Number(issue.minimum))}`;
        else
          message = "Invalid input";
        break;
      case ZodIssueCode.too_big:
        if (issue.type === "array")
          message = `Array must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `less than`} ${issue.maximum} element(s)`;
        else if (issue.type === "string")
          message = `String must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `under`} ${issue.maximum} character(s)`;
        else if (issue.type === "number")
          message = `Number must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
        else if (issue.type === "bigint")
          message = `BigInt must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
        else if (issue.type === "date")
          message = `Date must be ${issue.exact ? `exactly` : issue.inclusive ? `smaller than or equal to` : `smaller than`} ${new Date(Number(issue.maximum))}`;
        else
          message = "Invalid input";
        break;
      case ZodIssueCode.custom:
        message = `Invalid input`;
        break;
      case ZodIssueCode.invalid_intersection_types:
        message = `Intersection results could not be merged`;
        break;
      case ZodIssueCode.not_multiple_of:
        message = `Number must be a multiple of ${issue.multipleOf}`;
        break;
      case ZodIssueCode.not_finite:
        message = "Number must be finite";
        break;
      default:
        message = _ctx.defaultError;
        util.assertNever(issue);
    }
    return { message };
  };
  var en_default = errorMap;

  // node_modules/zod/v3/errors.js
  var overrideErrorMap = en_default;
  function setErrorMap(map) {
    overrideErrorMap = map;
  }
  function getErrorMap() {
    return overrideErrorMap;
  }

  // node_modules/zod/v3/helpers/parseUtil.js
  var makeIssue = (params) => {
    const { data, path, errorMaps, issueData } = params;
    const fullPath = [...path, ...issueData.path || []];
    const fullIssue = {
      ...issueData,
      path: fullPath
    };
    if (issueData.message !== void 0) {
      return {
        ...issueData,
        path: fullPath,
        message: issueData.message
      };
    }
    let errorMessage = "";
    const maps = errorMaps.filter((m) => !!m).slice().reverse();
    for (const map of maps) {
      errorMessage = map(fullIssue, { data, defaultError: errorMessage }).message;
    }
    return {
      ...issueData,
      path: fullPath,
      message: errorMessage
    };
  };
  var EMPTY_PATH = [];
  function addIssueToContext(ctx, issueData) {
    const overrideMap = getErrorMap();
    const issue = makeIssue({
      issueData,
      data: ctx.data,
      path: ctx.path,
      errorMaps: [
        ctx.common.contextualErrorMap,
        // contextual error map is first priority
        ctx.schemaErrorMap,
        // then schema-bound map if available
        overrideMap,
        // then global override map
        overrideMap === en_default ? void 0 : en_default
        // then global default map
      ].filter((x) => !!x)
    });
    ctx.common.issues.push(issue);
  }
  var ParseStatus = class _ParseStatus {
    constructor() {
      this.value = "valid";
    }
    dirty() {
      if (this.value === "valid")
        this.value = "dirty";
    }
    abort() {
      if (this.value !== "aborted")
        this.value = "aborted";
    }
    static mergeArray(status, results) {
      const arrayValue = [];
      for (const s of results) {
        if (s.status === "aborted")
          return INVALID;
        if (s.status === "dirty")
          status.dirty();
        arrayValue.push(s.value);
      }
      return { status: status.value, value: arrayValue };
    }
    static async mergeObjectAsync(status, pairs) {
      const syncPairs = [];
      for (const pair of pairs) {
        const key = await pair.key;
        const value = await pair.value;
        syncPairs.push({
          key,
          value
        });
      }
      return _ParseStatus.mergeObjectSync(status, syncPairs);
    }
    static mergeObjectSync(status, pairs) {
      const finalObject = {};
      for (const pair of pairs) {
        const { key, value } = pair;
        if (key.status === "aborted")
          return INVALID;
        if (value.status === "aborted")
          return INVALID;
        if (key.status === "dirty")
          status.dirty();
        if (value.status === "dirty")
          status.dirty();
        if (key.value !== "__proto__" && (typeof value.value !== "undefined" || pair.alwaysSet)) {
          finalObject[key.value] = value.value;
        }
      }
      return { status: status.value, value: finalObject };
    }
  };
  var INVALID = Object.freeze({
    status: "aborted"
  });
  var DIRTY = (value) => ({ status: "dirty", value });
  var OK = (value) => ({ status: "valid", value });
  var isAborted = (x) => x.status === "aborted";
  var isDirty = (x) => x.status === "dirty";
  var isValid = (x) => x.status === "valid";
  var isAsync = (x) => typeof Promise !== "undefined" && x instanceof Promise;

  // node_modules/zod/v3/helpers/errorUtil.js
  var errorUtil;
  (function(errorUtil2) {
    errorUtil2.errToObj = (message) => typeof message === "string" ? { message } : message || {};
    errorUtil2.toString = (message) => typeof message === "string" ? message : message == null ? void 0 : message.message;
  })(errorUtil || (errorUtil = {}));

  // node_modules/zod/v3/types.js
  var ParseInputLazyPath = class {
    constructor(parent, value, path, key) {
      this._cachedPath = [];
      this.parent = parent;
      this.data = value;
      this._path = path;
      this._key = key;
    }
    get path() {
      if (!this._cachedPath.length) {
        if (Array.isArray(this._key)) {
          this._cachedPath.push(...this._path, ...this._key);
        } else {
          this._cachedPath.push(...this._path, this._key);
        }
      }
      return this._cachedPath;
    }
  };
  var handleResult = (ctx, result) => {
    if (isValid(result)) {
      return { success: true, data: result.value };
    } else {
      if (!ctx.common.issues.length) {
        throw new Error("Validation failed but no issues detected.");
      }
      return {
        success: false,
        get error() {
          if (this._error)
            return this._error;
          const error = new ZodError(ctx.common.issues);
          this._error = error;
          return this._error;
        }
      };
    }
  };
  function processCreateParams(params) {
    if (!params)
      return {};
    const { errorMap: errorMap2, invalid_type_error, required_error, description } = params;
    if (errorMap2 && (invalid_type_error || required_error)) {
      throw new Error(`Can't use "invalid_type_error" or "required_error" in conjunction with custom error map.`);
    }
    if (errorMap2)
      return { errorMap: errorMap2, description };
    const customMap = (iss, ctx) => {
      var _a, _b;
      const { message } = params;
      if (iss.code === "invalid_enum_value") {
        return { message: message != null ? message : ctx.defaultError };
      }
      if (typeof ctx.data === "undefined") {
        return { message: (_a = message != null ? message : required_error) != null ? _a : ctx.defaultError };
      }
      if (iss.code !== "invalid_type")
        return { message: ctx.defaultError };
      return { message: (_b = message != null ? message : invalid_type_error) != null ? _b : ctx.defaultError };
    };
    return { errorMap: customMap, description };
  }
  var ZodType = class {
    get description() {
      return this._def.description;
    }
    _getType(input) {
      return getParsedType(input.data);
    }
    _getOrReturnCtx(input, ctx) {
      return ctx || {
        common: input.parent.common,
        data: input.data,
        parsedType: getParsedType(input.data),
        schemaErrorMap: this._def.errorMap,
        path: input.path,
        parent: input.parent
      };
    }
    _processInputParams(input) {
      return {
        status: new ParseStatus(),
        ctx: {
          common: input.parent.common,
          data: input.data,
          parsedType: getParsedType(input.data),
          schemaErrorMap: this._def.errorMap,
          path: input.path,
          parent: input.parent
        }
      };
    }
    _parseSync(input) {
      const result = this._parse(input);
      if (isAsync(result)) {
        throw new Error("Synchronous parse encountered promise.");
      }
      return result;
    }
    _parseAsync(input) {
      const result = this._parse(input);
      return Promise.resolve(result);
    }
    parse(data, params) {
      const result = this.safeParse(data, params);
      if (result.success)
        return result.data;
      throw result.error;
    }
    safeParse(data, params) {
      var _a;
      const ctx = {
        common: {
          issues: [],
          async: (_a = params == null ? void 0 : params.async) != null ? _a : false,
          contextualErrorMap: params == null ? void 0 : params.errorMap
        },
        path: (params == null ? void 0 : params.path) || [],
        schemaErrorMap: this._def.errorMap,
        parent: null,
        data,
        parsedType: getParsedType(data)
      };
      const result = this._parseSync({ data, path: ctx.path, parent: ctx });
      return handleResult(ctx, result);
    }
    "~validate"(data) {
      var _a, _b;
      const ctx = {
        common: {
          issues: [],
          async: !!this["~standard"].async
        },
        path: [],
        schemaErrorMap: this._def.errorMap,
        parent: null,
        data,
        parsedType: getParsedType(data)
      };
      if (!this["~standard"].async) {
        try {
          const result = this._parseSync({ data, path: [], parent: ctx });
          return isValid(result) ? {
            value: result.value
          } : {
            issues: ctx.common.issues
          };
        } catch (err) {
          if ((_b = (_a = err == null ? void 0 : err.message) == null ? void 0 : _a.toLowerCase()) == null ? void 0 : _b.includes("encountered")) {
            this["~standard"].async = true;
          }
          ctx.common = {
            issues: [],
            async: true
          };
        }
      }
      return this._parseAsync({ data, path: [], parent: ctx }).then((result) => isValid(result) ? {
        value: result.value
      } : {
        issues: ctx.common.issues
      });
    }
    async parseAsync(data, params) {
      const result = await this.safeParseAsync(data, params);
      if (result.success)
        return result.data;
      throw result.error;
    }
    async safeParseAsync(data, params) {
      const ctx = {
        common: {
          issues: [],
          contextualErrorMap: params == null ? void 0 : params.errorMap,
          async: true
        },
        path: (params == null ? void 0 : params.path) || [],
        schemaErrorMap: this._def.errorMap,
        parent: null,
        data,
        parsedType: getParsedType(data)
      };
      const maybeAsyncResult = this._parse({ data, path: ctx.path, parent: ctx });
      const result = await (isAsync(maybeAsyncResult) ? maybeAsyncResult : Promise.resolve(maybeAsyncResult));
      return handleResult(ctx, result);
    }
    refine(check, message) {
      const getIssueProperties = (val) => {
        if (typeof message === "string" || typeof message === "undefined") {
          return { message };
        } else if (typeof message === "function") {
          return message(val);
        } else {
          return message;
        }
      };
      return this._refinement((val, ctx) => {
        const result = check(val);
        const setError = () => ctx.addIssue({
          code: ZodIssueCode.custom,
          ...getIssueProperties(val)
        });
        if (typeof Promise !== "undefined" && result instanceof Promise) {
          return result.then((data) => {
            if (!data) {
              setError();
              return false;
            } else {
              return true;
            }
          });
        }
        if (!result) {
          setError();
          return false;
        } else {
          return true;
        }
      });
    }
    refinement(check, refinementData) {
      return this._refinement((val, ctx) => {
        if (!check(val)) {
          ctx.addIssue(typeof refinementData === "function" ? refinementData(val, ctx) : refinementData);
          return false;
        } else {
          return true;
        }
      });
    }
    _refinement(refinement) {
      return new ZodEffects({
        schema: this,
        typeName: ZodFirstPartyTypeKind.ZodEffects,
        effect: { type: "refinement", refinement }
      });
    }
    superRefine(refinement) {
      return this._refinement(refinement);
    }
    constructor(def) {
      this.spa = this.safeParseAsync;
      this._def = def;
      this.parse = this.parse.bind(this);
      this.safeParse = this.safeParse.bind(this);
      this.parseAsync = this.parseAsync.bind(this);
      this.safeParseAsync = this.safeParseAsync.bind(this);
      this.spa = this.spa.bind(this);
      this.refine = this.refine.bind(this);
      this.refinement = this.refinement.bind(this);
      this.superRefine = this.superRefine.bind(this);
      this.optional = this.optional.bind(this);
      this.nullable = this.nullable.bind(this);
      this.nullish = this.nullish.bind(this);
      this.array = this.array.bind(this);
      this.promise = this.promise.bind(this);
      this.or = this.or.bind(this);
      this.and = this.and.bind(this);
      this.transform = this.transform.bind(this);
      this.brand = this.brand.bind(this);
      this.default = this.default.bind(this);
      this.catch = this.catch.bind(this);
      this.describe = this.describe.bind(this);
      this.pipe = this.pipe.bind(this);
      this.readonly = this.readonly.bind(this);
      this.isNullable = this.isNullable.bind(this);
      this.isOptional = this.isOptional.bind(this);
      this["~standard"] = {
        version: 1,
        vendor: "zod",
        validate: (data) => this["~validate"](data)
      };
    }
    optional() {
      return ZodOptional.create(this, this._def);
    }
    nullable() {
      return ZodNullable.create(this, this._def);
    }
    nullish() {
      return this.nullable().optional();
    }
    array() {
      return ZodArray.create(this);
    }
    promise() {
      return ZodPromise.create(this, this._def);
    }
    or(option) {
      return ZodUnion.create([this, option], this._def);
    }
    and(incoming) {
      return ZodIntersection.create(this, incoming, this._def);
    }
    transform(transform) {
      return new ZodEffects({
        ...processCreateParams(this._def),
        schema: this,
        typeName: ZodFirstPartyTypeKind.ZodEffects,
        effect: { type: "transform", transform }
      });
    }
    default(def) {
      const defaultValueFunc = typeof def === "function" ? def : () => def;
      return new ZodDefault({
        ...processCreateParams(this._def),
        innerType: this,
        defaultValue: defaultValueFunc,
        typeName: ZodFirstPartyTypeKind.ZodDefault
      });
    }
    brand() {
      return new ZodBranded({
        typeName: ZodFirstPartyTypeKind.ZodBranded,
        type: this,
        ...processCreateParams(this._def)
      });
    }
    catch(def) {
      const catchValueFunc = typeof def === "function" ? def : () => def;
      return new ZodCatch({
        ...processCreateParams(this._def),
        innerType: this,
        catchValue: catchValueFunc,
        typeName: ZodFirstPartyTypeKind.ZodCatch
      });
    }
    describe(description) {
      const This = this.constructor;
      return new This({
        ...this._def,
        description
      });
    }
    pipe(target) {
      return ZodPipeline.create(this, target);
    }
    readonly() {
      return ZodReadonly.create(this);
    }
    isOptional() {
      return this.safeParse(void 0).success;
    }
    isNullable() {
      return this.safeParse(null).success;
    }
  };
  var cuidRegex = /^c[^\s-]{8,}$/i;
  var cuid2Regex = /^[0-9a-z]+$/;
  var ulidRegex = /^[0-9A-HJKMNP-TV-Z]{26}$/i;
  var uuidRegex = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/i;
  var nanoidRegex = /^[a-z0-9_-]{21}$/i;
  var jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;
  var durationRegex = /^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/;
  var emailRegex = /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i;
  var _emojiRegex = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
  var emojiRegex;
  var ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
  var ipv4CidrRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/(3[0-2]|[12]?[0-9])$/;
  var ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/;
  var ipv6CidrRegex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
  var base64Regex = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;
  var base64urlRegex = /^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/;
  var dateRegexSource = `((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))`;
  var dateRegex = new RegExp(`^${dateRegexSource}$`);
  function timeRegexSource(args) {
    let secondsRegexSource = `[0-5]\\d`;
    if (args.precision) {
      secondsRegexSource = `${secondsRegexSource}\\.\\d{${args.precision}}`;
    } else if (args.precision == null) {
      secondsRegexSource = `${secondsRegexSource}(\\.\\d+)?`;
    }
    const secondsQuantifier = args.precision ? "+" : "?";
    return `([01]\\d|2[0-3]):[0-5]\\d(:${secondsRegexSource})${secondsQuantifier}`;
  }
  function timeRegex(args) {
    return new RegExp(`^${timeRegexSource(args)}$`);
  }
  function datetimeRegex(args) {
    let regex = `${dateRegexSource}T${timeRegexSource(args)}`;
    const opts = [];
    opts.push(args.local ? `Z?` : `Z`);
    if (args.offset)
      opts.push(`([+-]\\d{2}:?\\d{2})`);
    regex = `${regex}(${opts.join("|")})`;
    return new RegExp(`^${regex}$`);
  }
  function isValidIP(ip, version) {
    if ((version === "v4" || !version) && ipv4Regex.test(ip)) {
      return true;
    }
    if ((version === "v6" || !version) && ipv6Regex.test(ip)) {
      return true;
    }
    return false;
  }
  function isValidJWT(jwt, alg) {
    if (!jwtRegex.test(jwt))
      return false;
    try {
      const [header] = jwt.split(".");
      if (!header)
        return false;
      const base64 = header.replace(/-/g, "+").replace(/_/g, "/").padEnd(header.length + (4 - header.length % 4) % 4, "=");
      const decoded = JSON.parse(atob(base64));
      if (typeof decoded !== "object" || decoded === null)
        return false;
      if ("typ" in decoded && (decoded == null ? void 0 : decoded.typ) !== "JWT")
        return false;
      if (!decoded.alg)
        return false;
      if (alg && decoded.alg !== alg)
        return false;
      return true;
    } catch (e) {
      return false;
    }
  }
  function isValidCidr(ip, version) {
    if ((version === "v4" || !version) && ipv4CidrRegex.test(ip)) {
      return true;
    }
    if ((version === "v6" || !version) && ipv6CidrRegex.test(ip)) {
      return true;
    }
    return false;
  }
  var ZodString = class _ZodString extends ZodType {
    _parse(input) {
      if (this._def.coerce) {
        input.data = String(input.data);
      }
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.string) {
        const ctx2 = this._getOrReturnCtx(input);
        addIssueToContext(ctx2, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.string,
          received: ctx2.parsedType
        });
        return INVALID;
      }
      const status = new ParseStatus();
      let ctx = void 0;
      for (const check of this._def.checks) {
        if (check.kind === "min") {
          if (input.data.length < check.value) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              minimum: check.value,
              type: "string",
              inclusive: true,
              exact: false,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "max") {
          if (input.data.length > check.value) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              maximum: check.value,
              type: "string",
              inclusive: true,
              exact: false,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "length") {
          const tooBig = input.data.length > check.value;
          const tooSmall = input.data.length < check.value;
          if (tooBig || tooSmall) {
            ctx = this._getOrReturnCtx(input, ctx);
            if (tooBig) {
              addIssueToContext(ctx, {
                code: ZodIssueCode.too_big,
                maximum: check.value,
                type: "string",
                inclusive: true,
                exact: true,
                message: check.message
              });
            } else if (tooSmall) {
              addIssueToContext(ctx, {
                code: ZodIssueCode.too_small,
                minimum: check.value,
                type: "string",
                inclusive: true,
                exact: true,
                message: check.message
              });
            }
            status.dirty();
          }
        } else if (check.kind === "email") {
          if (!emailRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "email",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "emoji") {
          if (!emojiRegex) {
            emojiRegex = new RegExp(_emojiRegex, "u");
          }
          if (!emojiRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "emoji",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "uuid") {
          if (!uuidRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "uuid",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "nanoid") {
          if (!nanoidRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "nanoid",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "cuid") {
          if (!cuidRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "cuid",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "cuid2") {
          if (!cuid2Regex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "cuid2",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "ulid") {
          if (!ulidRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "ulid",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "url") {
          try {
            new URL(input.data);
          } catch (e) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "url",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "regex") {
          check.regex.lastIndex = 0;
          const testResult = check.regex.test(input.data);
          if (!testResult) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "regex",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "trim") {
          input.data = input.data.trim();
        } else if (check.kind === "includes") {
          if (!input.data.includes(check.value, check.position)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: { includes: check.value, position: check.position },
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "toLowerCase") {
          input.data = input.data.toLowerCase();
        } else if (check.kind === "toUpperCase") {
          input.data = input.data.toUpperCase();
        } else if (check.kind === "startsWith") {
          if (!input.data.startsWith(check.value)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: { startsWith: check.value },
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "endsWith") {
          if (!input.data.endsWith(check.value)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: { endsWith: check.value },
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "datetime") {
          const regex = datetimeRegex(check);
          if (!regex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: "datetime",
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "date") {
          const regex = dateRegex;
          if (!regex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: "date",
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "time") {
          const regex = timeRegex(check);
          if (!regex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: "time",
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "duration") {
          if (!durationRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "duration",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "ip") {
          if (!isValidIP(input.data, check.version)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "ip",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "jwt") {
          if (!isValidJWT(input.data, check.alg)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "jwt",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "cidr") {
          if (!isValidCidr(input.data, check.version)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "cidr",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "base64") {
          if (!base64Regex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "base64",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "base64url") {
          if (!base64urlRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "base64url",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else {
          util.assertNever(check);
        }
      }
      return { status: status.value, value: input.data };
    }
    _regex(regex, validation, message) {
      return this.refinement((data) => regex.test(data), {
        validation,
        code: ZodIssueCode.invalid_string,
        ...errorUtil.errToObj(message)
      });
    }
    _addCheck(check) {
      return new _ZodString({
        ...this._def,
        checks: [...this._def.checks, check]
      });
    }
    email(message) {
      return this._addCheck({ kind: "email", ...errorUtil.errToObj(message) });
    }
    url(message) {
      return this._addCheck({ kind: "url", ...errorUtil.errToObj(message) });
    }
    emoji(message) {
      return this._addCheck({ kind: "emoji", ...errorUtil.errToObj(message) });
    }
    uuid(message) {
      return this._addCheck({ kind: "uuid", ...errorUtil.errToObj(message) });
    }
    nanoid(message) {
      return this._addCheck({ kind: "nanoid", ...errorUtil.errToObj(message) });
    }
    cuid(message) {
      return this._addCheck({ kind: "cuid", ...errorUtil.errToObj(message) });
    }
    cuid2(message) {
      return this._addCheck({ kind: "cuid2", ...errorUtil.errToObj(message) });
    }
    ulid(message) {
      return this._addCheck({ kind: "ulid", ...errorUtil.errToObj(message) });
    }
    base64(message) {
      return this._addCheck({ kind: "base64", ...errorUtil.errToObj(message) });
    }
    base64url(message) {
      return this._addCheck({
        kind: "base64url",
        ...errorUtil.errToObj(message)
      });
    }
    jwt(options) {
      return this._addCheck({ kind: "jwt", ...errorUtil.errToObj(options) });
    }
    ip(options) {
      return this._addCheck({ kind: "ip", ...errorUtil.errToObj(options) });
    }
    cidr(options) {
      return this._addCheck({ kind: "cidr", ...errorUtil.errToObj(options) });
    }
    datetime(options) {
      var _a, _b;
      if (typeof options === "string") {
        return this._addCheck({
          kind: "datetime",
          precision: null,
          offset: false,
          local: false,
          message: options
        });
      }
      return this._addCheck({
        kind: "datetime",
        precision: typeof (options == null ? void 0 : options.precision) === "undefined" ? null : options == null ? void 0 : options.precision,
        offset: (_a = options == null ? void 0 : options.offset) != null ? _a : false,
        local: (_b = options == null ? void 0 : options.local) != null ? _b : false,
        ...errorUtil.errToObj(options == null ? void 0 : options.message)
      });
    }
    date(message) {
      return this._addCheck({ kind: "date", message });
    }
    time(options) {
      if (typeof options === "string") {
        return this._addCheck({
          kind: "time",
          precision: null,
          message: options
        });
      }
      return this._addCheck({
        kind: "time",
        precision: typeof (options == null ? void 0 : options.precision) === "undefined" ? null : options == null ? void 0 : options.precision,
        ...errorUtil.errToObj(options == null ? void 0 : options.message)
      });
    }
    duration(message) {
      return this._addCheck({ kind: "duration", ...errorUtil.errToObj(message) });
    }
    regex(regex, message) {
      return this._addCheck({
        kind: "regex",
        regex,
        ...errorUtil.errToObj(message)
      });
    }
    includes(value, options) {
      return this._addCheck({
        kind: "includes",
        value,
        position: options == null ? void 0 : options.position,
        ...errorUtil.errToObj(options == null ? void 0 : options.message)
      });
    }
    startsWith(value, message) {
      return this._addCheck({
        kind: "startsWith",
        value,
        ...errorUtil.errToObj(message)
      });
    }
    endsWith(value, message) {
      return this._addCheck({
        kind: "endsWith",
        value,
        ...errorUtil.errToObj(message)
      });
    }
    min(minLength, message) {
      return this._addCheck({
        kind: "min",
        value: minLength,
        ...errorUtil.errToObj(message)
      });
    }
    max(maxLength, message) {
      return this._addCheck({
        kind: "max",
        value: maxLength,
        ...errorUtil.errToObj(message)
      });
    }
    length(len, message) {
      return this._addCheck({
        kind: "length",
        value: len,
        ...errorUtil.errToObj(message)
      });
    }
    /**
     * Equivalent to `.min(1)`
     */
    nonempty(message) {
      return this.min(1, errorUtil.errToObj(message));
    }
    trim() {
      return new _ZodString({
        ...this._def,
        checks: [...this._def.checks, { kind: "trim" }]
      });
    }
    toLowerCase() {
      return new _ZodString({
        ...this._def,
        checks: [...this._def.checks, { kind: "toLowerCase" }]
      });
    }
    toUpperCase() {
      return new _ZodString({
        ...this._def,
        checks: [...this._def.checks, { kind: "toUpperCase" }]
      });
    }
    get isDatetime() {
      return !!this._def.checks.find((ch) => ch.kind === "datetime");
    }
    get isDate() {
      return !!this._def.checks.find((ch) => ch.kind === "date");
    }
    get isTime() {
      return !!this._def.checks.find((ch) => ch.kind === "time");
    }
    get isDuration() {
      return !!this._def.checks.find((ch) => ch.kind === "duration");
    }
    get isEmail() {
      return !!this._def.checks.find((ch) => ch.kind === "email");
    }
    get isURL() {
      return !!this._def.checks.find((ch) => ch.kind === "url");
    }
    get isEmoji() {
      return !!this._def.checks.find((ch) => ch.kind === "emoji");
    }
    get isUUID() {
      return !!this._def.checks.find((ch) => ch.kind === "uuid");
    }
    get isNANOID() {
      return !!this._def.checks.find((ch) => ch.kind === "nanoid");
    }
    get isCUID() {
      return !!this._def.checks.find((ch) => ch.kind === "cuid");
    }
    get isCUID2() {
      return !!this._def.checks.find((ch) => ch.kind === "cuid2");
    }
    get isULID() {
      return !!this._def.checks.find((ch) => ch.kind === "ulid");
    }
    get isIP() {
      return !!this._def.checks.find((ch) => ch.kind === "ip");
    }
    get isCIDR() {
      return !!this._def.checks.find((ch) => ch.kind === "cidr");
    }
    get isBase64() {
      return !!this._def.checks.find((ch) => ch.kind === "base64");
    }
    get isBase64url() {
      return !!this._def.checks.find((ch) => ch.kind === "base64url");
    }
    get minLength() {
      let min = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "min") {
          if (min === null || ch.value > min)
            min = ch.value;
        }
      }
      return min;
    }
    get maxLength() {
      let max = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "max") {
          if (max === null || ch.value < max)
            max = ch.value;
        }
      }
      return max;
    }
  };
  ZodString.create = (params) => {
    var _a;
    return new ZodString({
      checks: [],
      typeName: ZodFirstPartyTypeKind.ZodString,
      coerce: (_a = params == null ? void 0 : params.coerce) != null ? _a : false,
      ...processCreateParams(params)
    });
  };
  function floatSafeRemainder(val, step) {
    const valDecCount = (val.toString().split(".")[1] || "").length;
    const stepDecCount = (step.toString().split(".")[1] || "").length;
    const decCount = valDecCount > stepDecCount ? valDecCount : stepDecCount;
    const valInt = Number.parseInt(val.toFixed(decCount).replace(".", ""));
    const stepInt = Number.parseInt(step.toFixed(decCount).replace(".", ""));
    return valInt % stepInt / 10 ** decCount;
  }
  var ZodNumber = class _ZodNumber extends ZodType {
    constructor() {
      super(...arguments);
      this.min = this.gte;
      this.max = this.lte;
      this.step = this.multipleOf;
    }
    _parse(input) {
      if (this._def.coerce) {
        input.data = Number(input.data);
      }
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.number) {
        const ctx2 = this._getOrReturnCtx(input);
        addIssueToContext(ctx2, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.number,
          received: ctx2.parsedType
        });
        return INVALID;
      }
      let ctx = void 0;
      const status = new ParseStatus();
      for (const check of this._def.checks) {
        if (check.kind === "int") {
          if (!util.isInteger(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_type,
              expected: "integer",
              received: "float",
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "min") {
          const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
          if (tooSmall) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              minimum: check.value,
              type: "number",
              inclusive: check.inclusive,
              exact: false,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "max") {
          const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
          if (tooBig) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              maximum: check.value,
              type: "number",
              inclusive: check.inclusive,
              exact: false,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "multipleOf") {
          if (floatSafeRemainder(input.data, check.value) !== 0) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.not_multiple_of,
              multipleOf: check.value,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "finite") {
          if (!Number.isFinite(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.not_finite,
              message: check.message
            });
            status.dirty();
          }
        } else {
          util.assertNever(check);
        }
      }
      return { status: status.value, value: input.data };
    }
    gte(value, message) {
      return this.setLimit("min", value, true, errorUtil.toString(message));
    }
    gt(value, message) {
      return this.setLimit("min", value, false, errorUtil.toString(message));
    }
    lte(value, message) {
      return this.setLimit("max", value, true, errorUtil.toString(message));
    }
    lt(value, message) {
      return this.setLimit("max", value, false, errorUtil.toString(message));
    }
    setLimit(kind, value, inclusive, message) {
      return new _ZodNumber({
        ...this._def,
        checks: [
          ...this._def.checks,
          {
            kind,
            value,
            inclusive,
            message: errorUtil.toString(message)
          }
        ]
      });
    }
    _addCheck(check) {
      return new _ZodNumber({
        ...this._def,
        checks: [...this._def.checks, check]
      });
    }
    int(message) {
      return this._addCheck({
        kind: "int",
        message: errorUtil.toString(message)
      });
    }
    positive(message) {
      return this._addCheck({
        kind: "min",
        value: 0,
        inclusive: false,
        message: errorUtil.toString(message)
      });
    }
    negative(message) {
      return this._addCheck({
        kind: "max",
        value: 0,
        inclusive: false,
        message: errorUtil.toString(message)
      });
    }
    nonpositive(message) {
      return this._addCheck({
        kind: "max",
        value: 0,
        inclusive: true,
        message: errorUtil.toString(message)
      });
    }
    nonnegative(message) {
      return this._addCheck({
        kind: "min",
        value: 0,
        inclusive: true,
        message: errorUtil.toString(message)
      });
    }
    multipleOf(value, message) {
      return this._addCheck({
        kind: "multipleOf",
        value,
        message: errorUtil.toString(message)
      });
    }
    finite(message) {
      return this._addCheck({
        kind: "finite",
        message: errorUtil.toString(message)
      });
    }
    safe(message) {
      return this._addCheck({
        kind: "min",
        inclusive: true,
        value: Number.MIN_SAFE_INTEGER,
        message: errorUtil.toString(message)
      })._addCheck({
        kind: "max",
        inclusive: true,
        value: Number.MAX_SAFE_INTEGER,
        message: errorUtil.toString(message)
      });
    }
    get minValue() {
      let min = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "min") {
          if (min === null || ch.value > min)
            min = ch.value;
        }
      }
      return min;
    }
    get maxValue() {
      let max = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "max") {
          if (max === null || ch.value < max)
            max = ch.value;
        }
      }
      return max;
    }
    get isInt() {
      return !!this._def.checks.find((ch) => ch.kind === "int" || ch.kind === "multipleOf" && util.isInteger(ch.value));
    }
    get isFinite() {
      let max = null;
      let min = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "finite" || ch.kind === "int" || ch.kind === "multipleOf") {
          return true;
        } else if (ch.kind === "min") {
          if (min === null || ch.value > min)
            min = ch.value;
        } else if (ch.kind === "max") {
          if (max === null || ch.value < max)
            max = ch.value;
        }
      }
      return Number.isFinite(min) && Number.isFinite(max);
    }
  };
  ZodNumber.create = (params) => {
    return new ZodNumber({
      checks: [],
      typeName: ZodFirstPartyTypeKind.ZodNumber,
      coerce: (params == null ? void 0 : params.coerce) || false,
      ...processCreateParams(params)
    });
  };
  var ZodBigInt = class _ZodBigInt extends ZodType {
    constructor() {
      super(...arguments);
      this.min = this.gte;
      this.max = this.lte;
    }
    _parse(input) {
      if (this._def.coerce) {
        try {
          input.data = BigInt(input.data);
        } catch (e) {
          return this._getInvalidInput(input);
        }
      }
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.bigint) {
        return this._getInvalidInput(input);
      }
      let ctx = void 0;
      const status = new ParseStatus();
      for (const check of this._def.checks) {
        if (check.kind === "min") {
          const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
          if (tooSmall) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              type: "bigint",
              minimum: check.value,
              inclusive: check.inclusive,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "max") {
          const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
          if (tooBig) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              type: "bigint",
              maximum: check.value,
              inclusive: check.inclusive,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "multipleOf") {
          if (input.data % check.value !== BigInt(0)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.not_multiple_of,
              multipleOf: check.value,
              message: check.message
            });
            status.dirty();
          }
        } else {
          util.assertNever(check);
        }
      }
      return { status: status.value, value: input.data };
    }
    _getInvalidInput(input) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.bigint,
        received: ctx.parsedType
      });
      return INVALID;
    }
    gte(value, message) {
      return this.setLimit("min", value, true, errorUtil.toString(message));
    }
    gt(value, message) {
      return this.setLimit("min", value, false, errorUtil.toString(message));
    }
    lte(value, message) {
      return this.setLimit("max", value, true, errorUtil.toString(message));
    }
    lt(value, message) {
      return this.setLimit("max", value, false, errorUtil.toString(message));
    }
    setLimit(kind, value, inclusive, message) {
      return new _ZodBigInt({
        ...this._def,
        checks: [
          ...this._def.checks,
          {
            kind,
            value,
            inclusive,
            message: errorUtil.toString(message)
          }
        ]
      });
    }
    _addCheck(check) {
      return new _ZodBigInt({
        ...this._def,
        checks: [...this._def.checks, check]
      });
    }
    positive(message) {
      return this._addCheck({
        kind: "min",
        value: BigInt(0),
        inclusive: false,
        message: errorUtil.toString(message)
      });
    }
    negative(message) {
      return this._addCheck({
        kind: "max",
        value: BigInt(0),
        inclusive: false,
        message: errorUtil.toString(message)
      });
    }
    nonpositive(message) {
      return this._addCheck({
        kind: "max",
        value: BigInt(0),
        inclusive: true,
        message: errorUtil.toString(message)
      });
    }
    nonnegative(message) {
      return this._addCheck({
        kind: "min",
        value: BigInt(0),
        inclusive: true,
        message: errorUtil.toString(message)
      });
    }
    multipleOf(value, message) {
      return this._addCheck({
        kind: "multipleOf",
        value,
        message: errorUtil.toString(message)
      });
    }
    get minValue() {
      let min = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "min") {
          if (min === null || ch.value > min)
            min = ch.value;
        }
      }
      return min;
    }
    get maxValue() {
      let max = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "max") {
          if (max === null || ch.value < max)
            max = ch.value;
        }
      }
      return max;
    }
  };
  ZodBigInt.create = (params) => {
    var _a;
    return new ZodBigInt({
      checks: [],
      typeName: ZodFirstPartyTypeKind.ZodBigInt,
      coerce: (_a = params == null ? void 0 : params.coerce) != null ? _a : false,
      ...processCreateParams(params)
    });
  };
  var ZodBoolean = class extends ZodType {
    _parse(input) {
      if (this._def.coerce) {
        input.data = Boolean(input.data);
      }
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.boolean) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.boolean,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return OK(input.data);
    }
  };
  ZodBoolean.create = (params) => {
    return new ZodBoolean({
      typeName: ZodFirstPartyTypeKind.ZodBoolean,
      coerce: (params == null ? void 0 : params.coerce) || false,
      ...processCreateParams(params)
    });
  };
  var ZodDate = class _ZodDate extends ZodType {
    _parse(input) {
      if (this._def.coerce) {
        input.data = new Date(input.data);
      }
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.date) {
        const ctx2 = this._getOrReturnCtx(input);
        addIssueToContext(ctx2, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.date,
          received: ctx2.parsedType
        });
        return INVALID;
      }
      if (Number.isNaN(input.data.getTime())) {
        const ctx2 = this._getOrReturnCtx(input);
        addIssueToContext(ctx2, {
          code: ZodIssueCode.invalid_date
        });
        return INVALID;
      }
      const status = new ParseStatus();
      let ctx = void 0;
      for (const check of this._def.checks) {
        if (check.kind === "min") {
          if (input.data.getTime() < check.value) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              message: check.message,
              inclusive: true,
              exact: false,
              minimum: check.value,
              type: "date"
            });
            status.dirty();
          }
        } else if (check.kind === "max") {
          if (input.data.getTime() > check.value) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              message: check.message,
              inclusive: true,
              exact: false,
              maximum: check.value,
              type: "date"
            });
            status.dirty();
          }
        } else {
          util.assertNever(check);
        }
      }
      return {
        status: status.value,
        value: new Date(input.data.getTime())
      };
    }
    _addCheck(check) {
      return new _ZodDate({
        ...this._def,
        checks: [...this._def.checks, check]
      });
    }
    min(minDate, message) {
      return this._addCheck({
        kind: "min",
        value: minDate.getTime(),
        message: errorUtil.toString(message)
      });
    }
    max(maxDate, message) {
      return this._addCheck({
        kind: "max",
        value: maxDate.getTime(),
        message: errorUtil.toString(message)
      });
    }
    get minDate() {
      let min = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "min") {
          if (min === null || ch.value > min)
            min = ch.value;
        }
      }
      return min != null ? new Date(min) : null;
    }
    get maxDate() {
      let max = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "max") {
          if (max === null || ch.value < max)
            max = ch.value;
        }
      }
      return max != null ? new Date(max) : null;
    }
  };
  ZodDate.create = (params) => {
    return new ZodDate({
      checks: [],
      coerce: (params == null ? void 0 : params.coerce) || false,
      typeName: ZodFirstPartyTypeKind.ZodDate,
      ...processCreateParams(params)
    });
  };
  var ZodSymbol = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.symbol) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.symbol,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return OK(input.data);
    }
  };
  ZodSymbol.create = (params) => {
    return new ZodSymbol({
      typeName: ZodFirstPartyTypeKind.ZodSymbol,
      ...processCreateParams(params)
    });
  };
  var ZodUndefined = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.undefined) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.undefined,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return OK(input.data);
    }
  };
  ZodUndefined.create = (params) => {
    return new ZodUndefined({
      typeName: ZodFirstPartyTypeKind.ZodUndefined,
      ...processCreateParams(params)
    });
  };
  var ZodNull = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.null) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.null,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return OK(input.data);
    }
  };
  ZodNull.create = (params) => {
    return new ZodNull({
      typeName: ZodFirstPartyTypeKind.ZodNull,
      ...processCreateParams(params)
    });
  };
  var ZodAny = class extends ZodType {
    constructor() {
      super(...arguments);
      this._any = true;
    }
    _parse(input) {
      return OK(input.data);
    }
  };
  ZodAny.create = (params) => {
    return new ZodAny({
      typeName: ZodFirstPartyTypeKind.ZodAny,
      ...processCreateParams(params)
    });
  };
  var ZodUnknown = class extends ZodType {
    constructor() {
      super(...arguments);
      this._unknown = true;
    }
    _parse(input) {
      return OK(input.data);
    }
  };
  ZodUnknown.create = (params) => {
    return new ZodUnknown({
      typeName: ZodFirstPartyTypeKind.ZodUnknown,
      ...processCreateParams(params)
    });
  };
  var ZodNever = class extends ZodType {
    _parse(input) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.never,
        received: ctx.parsedType
      });
      return INVALID;
    }
  };
  ZodNever.create = (params) => {
    return new ZodNever({
      typeName: ZodFirstPartyTypeKind.ZodNever,
      ...processCreateParams(params)
    });
  };
  var ZodVoid = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.undefined) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.void,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return OK(input.data);
    }
  };
  ZodVoid.create = (params) => {
    return new ZodVoid({
      typeName: ZodFirstPartyTypeKind.ZodVoid,
      ...processCreateParams(params)
    });
  };
  var ZodArray = class _ZodArray extends ZodType {
    _parse(input) {
      const { ctx, status } = this._processInputParams(input);
      const def = this._def;
      if (ctx.parsedType !== ZodParsedType.array) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.array,
          received: ctx.parsedType
        });
        return INVALID;
      }
      if (def.exactLength !== null) {
        const tooBig = ctx.data.length > def.exactLength.value;
        const tooSmall = ctx.data.length < def.exactLength.value;
        if (tooBig || tooSmall) {
          addIssueToContext(ctx, {
            code: tooBig ? ZodIssueCode.too_big : ZodIssueCode.too_small,
            minimum: tooSmall ? def.exactLength.value : void 0,
            maximum: tooBig ? def.exactLength.value : void 0,
            type: "array",
            inclusive: true,
            exact: true,
            message: def.exactLength.message
          });
          status.dirty();
        }
      }
      if (def.minLength !== null) {
        if (ctx.data.length < def.minLength.value) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: def.minLength.value,
            type: "array",
            inclusive: true,
            exact: false,
            message: def.minLength.message
          });
          status.dirty();
        }
      }
      if (def.maxLength !== null) {
        if (ctx.data.length > def.maxLength.value) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: def.maxLength.value,
            type: "array",
            inclusive: true,
            exact: false,
            message: def.maxLength.message
          });
          status.dirty();
        }
      }
      if (ctx.common.async) {
        return Promise.all([...ctx.data].map((item, i) => {
          return def.type._parseAsync(new ParseInputLazyPath(ctx, item, ctx.path, i));
        })).then((result2) => {
          return ParseStatus.mergeArray(status, result2);
        });
      }
      const result = [...ctx.data].map((item, i) => {
        return def.type._parseSync(new ParseInputLazyPath(ctx, item, ctx.path, i));
      });
      return ParseStatus.mergeArray(status, result);
    }
    get element() {
      return this._def.type;
    }
    min(minLength, message) {
      return new _ZodArray({
        ...this._def,
        minLength: { value: minLength, message: errorUtil.toString(message) }
      });
    }
    max(maxLength, message) {
      return new _ZodArray({
        ...this._def,
        maxLength: { value: maxLength, message: errorUtil.toString(message) }
      });
    }
    length(len, message) {
      return new _ZodArray({
        ...this._def,
        exactLength: { value: len, message: errorUtil.toString(message) }
      });
    }
    nonempty(message) {
      return this.min(1, message);
    }
  };
  ZodArray.create = (schema, params) => {
    return new ZodArray({
      type: schema,
      minLength: null,
      maxLength: null,
      exactLength: null,
      typeName: ZodFirstPartyTypeKind.ZodArray,
      ...processCreateParams(params)
    });
  };
  function deepPartialify(schema) {
    if (schema instanceof ZodObject) {
      const newShape = {};
      for (const key in schema.shape) {
        const fieldSchema = schema.shape[key];
        newShape[key] = ZodOptional.create(deepPartialify(fieldSchema));
      }
      return new ZodObject({
        ...schema._def,
        shape: () => newShape
      });
    } else if (schema instanceof ZodArray) {
      return new ZodArray({
        ...schema._def,
        type: deepPartialify(schema.element)
      });
    } else if (schema instanceof ZodOptional) {
      return ZodOptional.create(deepPartialify(schema.unwrap()));
    } else if (schema instanceof ZodNullable) {
      return ZodNullable.create(deepPartialify(schema.unwrap()));
    } else if (schema instanceof ZodTuple) {
      return ZodTuple.create(schema.items.map((item) => deepPartialify(item)));
    } else {
      return schema;
    }
  }
  var ZodObject = class _ZodObject extends ZodType {
    constructor() {
      super(...arguments);
      this._cached = null;
      this.nonstrict = this.passthrough;
      this.augment = this.extend;
    }
    _getCached() {
      if (this._cached !== null)
        return this._cached;
      const shape = this._def.shape();
      const keys = util.objectKeys(shape);
      this._cached = { shape, keys };
      return this._cached;
    }
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.object) {
        const ctx2 = this._getOrReturnCtx(input);
        addIssueToContext(ctx2, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.object,
          received: ctx2.parsedType
        });
        return INVALID;
      }
      const { status, ctx } = this._processInputParams(input);
      const { shape, keys: shapeKeys } = this._getCached();
      const extraKeys = [];
      if (!(this._def.catchall instanceof ZodNever && this._def.unknownKeys === "strip")) {
        for (const key in ctx.data) {
          if (!shapeKeys.includes(key)) {
            extraKeys.push(key);
          }
        }
      }
      const pairs = [];
      for (const key of shapeKeys) {
        const keyValidator = shape[key];
        const value = ctx.data[key];
        pairs.push({
          key: { status: "valid", value: key },
          value: keyValidator._parse(new ParseInputLazyPath(ctx, value, ctx.path, key)),
          alwaysSet: key in ctx.data
        });
      }
      if (this._def.catchall instanceof ZodNever) {
        const unknownKeys = this._def.unknownKeys;
        if (unknownKeys === "passthrough") {
          for (const key of extraKeys) {
            pairs.push({
              key: { status: "valid", value: key },
              value: { status: "valid", value: ctx.data[key] }
            });
          }
        } else if (unknownKeys === "strict") {
          if (extraKeys.length > 0) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.unrecognized_keys,
              keys: extraKeys
            });
            status.dirty();
          }
        } else if (unknownKeys === "strip") {
        } else {
          throw new Error(`Internal ZodObject error: invalid unknownKeys value.`);
        }
      } else {
        const catchall = this._def.catchall;
        for (const key of extraKeys) {
          const value = ctx.data[key];
          pairs.push({
            key: { status: "valid", value: key },
            value: catchall._parse(
              new ParseInputLazyPath(ctx, value, ctx.path, key)
              //, ctx.child(key), value, getParsedType(value)
            ),
            alwaysSet: key in ctx.data
          });
        }
      }
      if (ctx.common.async) {
        return Promise.resolve().then(async () => {
          const syncPairs = [];
          for (const pair of pairs) {
            const key = await pair.key;
            const value = await pair.value;
            syncPairs.push({
              key,
              value,
              alwaysSet: pair.alwaysSet
            });
          }
          return syncPairs;
        }).then((syncPairs) => {
          return ParseStatus.mergeObjectSync(status, syncPairs);
        });
      } else {
        return ParseStatus.mergeObjectSync(status, pairs);
      }
    }
    get shape() {
      return this._def.shape();
    }
    strict(message) {
      errorUtil.errToObj;
      return new _ZodObject({
        ...this._def,
        unknownKeys: "strict",
        ...message !== void 0 ? {
          errorMap: (issue, ctx) => {
            var _a, _b, _c, _d;
            const defaultError = (_c = (_b = (_a = this._def).errorMap) == null ? void 0 : _b.call(_a, issue, ctx).message) != null ? _c : ctx.defaultError;
            if (issue.code === "unrecognized_keys")
              return {
                message: (_d = errorUtil.errToObj(message).message) != null ? _d : defaultError
              };
            return {
              message: defaultError
            };
          }
        } : {}
      });
    }
    strip() {
      return new _ZodObject({
        ...this._def,
        unknownKeys: "strip"
      });
    }
    passthrough() {
      return new _ZodObject({
        ...this._def,
        unknownKeys: "passthrough"
      });
    }
    // const AugmentFactory =
    //   <Def extends ZodObjectDef>(def: Def) =>
    //   <Augmentation extends ZodRawShape>(
    //     augmentation: Augmentation
    //   ): ZodObject<
    //     extendShape<ReturnType<Def["shape"]>, Augmentation>,
    //     Def["unknownKeys"],
    //     Def["catchall"]
    //   > => {
    //     return new ZodObject({
    //       ...def,
    //       shape: () => ({
    //         ...def.shape(),
    //         ...augmentation,
    //       }),
    //     }) as any;
    //   };
    extend(augmentation) {
      return new _ZodObject({
        ...this._def,
        shape: () => ({
          ...this._def.shape(),
          ...augmentation
        })
      });
    }
    /**
     * Prior to zod@1.0.12 there was a bug in the
     * inferred type of merged objects. Please
     * upgrade if you are experiencing issues.
     */
    merge(merging) {
      const merged = new _ZodObject({
        unknownKeys: merging._def.unknownKeys,
        catchall: merging._def.catchall,
        shape: () => ({
          ...this._def.shape(),
          ...merging._def.shape()
        }),
        typeName: ZodFirstPartyTypeKind.ZodObject
      });
      return merged;
    }
    // merge<
    //   Incoming extends AnyZodObject,
    //   Augmentation extends Incoming["shape"],
    //   NewOutput extends {
    //     [k in keyof Augmentation | keyof Output]: k extends keyof Augmentation
    //       ? Augmentation[k]["_output"]
    //       : k extends keyof Output
    //       ? Output[k]
    //       : never;
    //   },
    //   NewInput extends {
    //     [k in keyof Augmentation | keyof Input]: k extends keyof Augmentation
    //       ? Augmentation[k]["_input"]
    //       : k extends keyof Input
    //       ? Input[k]
    //       : never;
    //   }
    // >(
    //   merging: Incoming
    // ): ZodObject<
    //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
    //   Incoming["_def"]["unknownKeys"],
    //   Incoming["_def"]["catchall"],
    //   NewOutput,
    //   NewInput
    // > {
    //   const merged: any = new ZodObject({
    //     unknownKeys: merging._def.unknownKeys,
    //     catchall: merging._def.catchall,
    //     shape: () =>
    //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
    //     typeName: ZodFirstPartyTypeKind.ZodObject,
    //   }) as any;
    //   return merged;
    // }
    setKey(key, schema) {
      return this.augment({ [key]: schema });
    }
    // merge<Incoming extends AnyZodObject>(
    //   merging: Incoming
    // ): //ZodObject<T & Incoming["_shape"], UnknownKeys, Catchall> = (merging) => {
    // ZodObject<
    //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
    //   Incoming["_def"]["unknownKeys"],
    //   Incoming["_def"]["catchall"]
    // > {
    //   // const mergedShape = objectUtil.mergeShapes(
    //   //   this._def.shape(),
    //   //   merging._def.shape()
    //   // );
    //   const merged: any = new ZodObject({
    //     unknownKeys: merging._def.unknownKeys,
    //     catchall: merging._def.catchall,
    //     shape: () =>
    //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
    //     typeName: ZodFirstPartyTypeKind.ZodObject,
    //   }) as any;
    //   return merged;
    // }
    catchall(index) {
      return new _ZodObject({
        ...this._def,
        catchall: index
      });
    }
    pick(mask) {
      const shape = {};
      for (const key of util.objectKeys(mask)) {
        if (mask[key] && this.shape[key]) {
          shape[key] = this.shape[key];
        }
      }
      return new _ZodObject({
        ...this._def,
        shape: () => shape
      });
    }
    omit(mask) {
      const shape = {};
      for (const key of util.objectKeys(this.shape)) {
        if (!mask[key]) {
          shape[key] = this.shape[key];
        }
      }
      return new _ZodObject({
        ...this._def,
        shape: () => shape
      });
    }
    /**
     * @deprecated
     */
    deepPartial() {
      return deepPartialify(this);
    }
    partial(mask) {
      const newShape = {};
      for (const key of util.objectKeys(this.shape)) {
        const fieldSchema = this.shape[key];
        if (mask && !mask[key]) {
          newShape[key] = fieldSchema;
        } else {
          newShape[key] = fieldSchema.optional();
        }
      }
      return new _ZodObject({
        ...this._def,
        shape: () => newShape
      });
    }
    required(mask) {
      const newShape = {};
      for (const key of util.objectKeys(this.shape)) {
        if (mask && !mask[key]) {
          newShape[key] = this.shape[key];
        } else {
          const fieldSchema = this.shape[key];
          let newField = fieldSchema;
          while (newField instanceof ZodOptional) {
            newField = newField._def.innerType;
          }
          newShape[key] = newField;
        }
      }
      return new _ZodObject({
        ...this._def,
        shape: () => newShape
      });
    }
    keyof() {
      return createZodEnum(util.objectKeys(this.shape));
    }
  };
  ZodObject.create = (shape, params) => {
    return new ZodObject({
      shape: () => shape,
      unknownKeys: "strip",
      catchall: ZodNever.create(),
      typeName: ZodFirstPartyTypeKind.ZodObject,
      ...processCreateParams(params)
    });
  };
  ZodObject.strictCreate = (shape, params) => {
    return new ZodObject({
      shape: () => shape,
      unknownKeys: "strict",
      catchall: ZodNever.create(),
      typeName: ZodFirstPartyTypeKind.ZodObject,
      ...processCreateParams(params)
    });
  };
  ZodObject.lazycreate = (shape, params) => {
    return new ZodObject({
      shape,
      unknownKeys: "strip",
      catchall: ZodNever.create(),
      typeName: ZodFirstPartyTypeKind.ZodObject,
      ...processCreateParams(params)
    });
  };
  var ZodUnion = class extends ZodType {
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      const options = this._def.options;
      function handleResults(results) {
        for (const result of results) {
          if (result.result.status === "valid") {
            return result.result;
          }
        }
        for (const result of results) {
          if (result.result.status === "dirty") {
            ctx.common.issues.push(...result.ctx.common.issues);
            return result.result;
          }
        }
        const unionErrors = results.map((result) => new ZodError(result.ctx.common.issues));
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_union,
          unionErrors
        });
        return INVALID;
      }
      if (ctx.common.async) {
        return Promise.all(options.map(async (option) => {
          const childCtx = {
            ...ctx,
            common: {
              ...ctx.common,
              issues: []
            },
            parent: null
          };
          return {
            result: await option._parseAsync({
              data: ctx.data,
              path: ctx.path,
              parent: childCtx
            }),
            ctx: childCtx
          };
        })).then(handleResults);
      } else {
        let dirty = void 0;
        const issues = [];
        for (const option of options) {
          const childCtx = {
            ...ctx,
            common: {
              ...ctx.common,
              issues: []
            },
            parent: null
          };
          const result = option._parseSync({
            data: ctx.data,
            path: ctx.path,
            parent: childCtx
          });
          if (result.status === "valid") {
            return result;
          } else if (result.status === "dirty" && !dirty) {
            dirty = { result, ctx: childCtx };
          }
          if (childCtx.common.issues.length) {
            issues.push(childCtx.common.issues);
          }
        }
        if (dirty) {
          ctx.common.issues.push(...dirty.ctx.common.issues);
          return dirty.result;
        }
        const unionErrors = issues.map((issues2) => new ZodError(issues2));
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_union,
          unionErrors
        });
        return INVALID;
      }
    }
    get options() {
      return this._def.options;
    }
  };
  ZodUnion.create = (types, params) => {
    return new ZodUnion({
      options: types,
      typeName: ZodFirstPartyTypeKind.ZodUnion,
      ...processCreateParams(params)
    });
  };
  var getDiscriminator = (type) => {
    if (type instanceof ZodLazy) {
      return getDiscriminator(type.schema);
    } else if (type instanceof ZodEffects) {
      return getDiscriminator(type.innerType());
    } else if (type instanceof ZodLiteral) {
      return [type.value];
    } else if (type instanceof ZodEnum) {
      return type.options;
    } else if (type instanceof ZodNativeEnum) {
      return util.objectValues(type.enum);
    } else if (type instanceof ZodDefault) {
      return getDiscriminator(type._def.innerType);
    } else if (type instanceof ZodUndefined) {
      return [void 0];
    } else if (type instanceof ZodNull) {
      return [null];
    } else if (type instanceof ZodOptional) {
      return [void 0, ...getDiscriminator(type.unwrap())];
    } else if (type instanceof ZodNullable) {
      return [null, ...getDiscriminator(type.unwrap())];
    } else if (type instanceof ZodBranded) {
      return getDiscriminator(type.unwrap());
    } else if (type instanceof ZodReadonly) {
      return getDiscriminator(type.unwrap());
    } else if (type instanceof ZodCatch) {
      return getDiscriminator(type._def.innerType);
    } else {
      return [];
    }
  };
  var ZodDiscriminatedUnion = class _ZodDiscriminatedUnion extends ZodType {
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.object) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.object,
          received: ctx.parsedType
        });
        return INVALID;
      }
      const discriminator = this.discriminator;
      const discriminatorValue = ctx.data[discriminator];
      const option = this.optionsMap.get(discriminatorValue);
      if (!option) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_union_discriminator,
          options: Array.from(this.optionsMap.keys()),
          path: [discriminator]
        });
        return INVALID;
      }
      if (ctx.common.async) {
        return option._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
      } else {
        return option._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
      }
    }
    get discriminator() {
      return this._def.discriminator;
    }
    get options() {
      return this._def.options;
    }
    get optionsMap() {
      return this._def.optionsMap;
    }
    /**
     * The constructor of the discriminated union schema. Its behaviour is very similar to that of the normal z.union() constructor.
     * However, it only allows a union of objects, all of which need to share a discriminator property. This property must
     * have a different value for each object in the union.
     * @param discriminator the name of the discriminator property
     * @param types an array of object schemas
     * @param params
     */
    static create(discriminator, options, params) {
      const optionsMap = /* @__PURE__ */ new Map();
      for (const type of options) {
        const discriminatorValues = getDiscriminator(type.shape[discriminator]);
        if (!discriminatorValues.length) {
          throw new Error(`A discriminator value for key \`${discriminator}\` could not be extracted from all schema options`);
        }
        for (const value of discriminatorValues) {
          if (optionsMap.has(value)) {
            throw new Error(`Discriminator property ${String(discriminator)} has duplicate value ${String(value)}`);
          }
          optionsMap.set(value, type);
        }
      }
      return new _ZodDiscriminatedUnion({
        typeName: ZodFirstPartyTypeKind.ZodDiscriminatedUnion,
        discriminator,
        options,
        optionsMap,
        ...processCreateParams(params)
      });
    }
  };
  function mergeValues(a, b) {
    const aType = getParsedType(a);
    const bType = getParsedType(b);
    if (a === b) {
      return { valid: true, data: a };
    } else if (aType === ZodParsedType.object && bType === ZodParsedType.object) {
      const bKeys = util.objectKeys(b);
      const sharedKeys = util.objectKeys(a).filter((key) => bKeys.indexOf(key) !== -1);
      const newObj = { ...a, ...b };
      for (const key of sharedKeys) {
        const sharedValue = mergeValues(a[key], b[key]);
        if (!sharedValue.valid) {
          return { valid: false };
        }
        newObj[key] = sharedValue.data;
      }
      return { valid: true, data: newObj };
    } else if (aType === ZodParsedType.array && bType === ZodParsedType.array) {
      if (a.length !== b.length) {
        return { valid: false };
      }
      const newArray = [];
      for (let index = 0; index < a.length; index++) {
        const itemA = a[index];
        const itemB = b[index];
        const sharedValue = mergeValues(itemA, itemB);
        if (!sharedValue.valid) {
          return { valid: false };
        }
        newArray.push(sharedValue.data);
      }
      return { valid: true, data: newArray };
    } else if (aType === ZodParsedType.date && bType === ZodParsedType.date && +a === +b) {
      return { valid: true, data: a };
    } else {
      return { valid: false };
    }
  }
  var ZodIntersection = class extends ZodType {
    _parse(input) {
      const { status, ctx } = this._processInputParams(input);
      const handleParsed = (parsedLeft, parsedRight) => {
        if (isAborted(parsedLeft) || isAborted(parsedRight)) {
          return INVALID;
        }
        const merged = mergeValues(parsedLeft.value, parsedRight.value);
        if (!merged.valid) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_intersection_types
          });
          return INVALID;
        }
        if (isDirty(parsedLeft) || isDirty(parsedRight)) {
          status.dirty();
        }
        return { status: status.value, value: merged.data };
      };
      if (ctx.common.async) {
        return Promise.all([
          this._def.left._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          }),
          this._def.right._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          })
        ]).then(([left, right]) => handleParsed(left, right));
      } else {
        return handleParsed(this._def.left._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        }), this._def.right._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        }));
      }
    }
  };
  ZodIntersection.create = (left, right, params) => {
    return new ZodIntersection({
      left,
      right,
      typeName: ZodFirstPartyTypeKind.ZodIntersection,
      ...processCreateParams(params)
    });
  };
  var ZodTuple = class _ZodTuple extends ZodType {
    _parse(input) {
      const { status, ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.array) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.array,
          received: ctx.parsedType
        });
        return INVALID;
      }
      if (ctx.data.length < this._def.items.length) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_small,
          minimum: this._def.items.length,
          inclusive: true,
          exact: false,
          type: "array"
        });
        return INVALID;
      }
      const rest = this._def.rest;
      if (!rest && ctx.data.length > this._def.items.length) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_big,
          maximum: this._def.items.length,
          inclusive: true,
          exact: false,
          type: "array"
        });
        status.dirty();
      }
      const items = [...ctx.data].map((item, itemIndex) => {
        const schema = this._def.items[itemIndex] || this._def.rest;
        if (!schema)
          return null;
        return schema._parse(new ParseInputLazyPath(ctx, item, ctx.path, itemIndex));
      }).filter((x) => !!x);
      if (ctx.common.async) {
        return Promise.all(items).then((results) => {
          return ParseStatus.mergeArray(status, results);
        });
      } else {
        return ParseStatus.mergeArray(status, items);
      }
    }
    get items() {
      return this._def.items;
    }
    rest(rest) {
      return new _ZodTuple({
        ...this._def,
        rest
      });
    }
  };
  ZodTuple.create = (schemas, params) => {
    if (!Array.isArray(schemas)) {
      throw new Error("You must pass an array of schemas to z.tuple([ ... ])");
    }
    return new ZodTuple({
      items: schemas,
      typeName: ZodFirstPartyTypeKind.ZodTuple,
      rest: null,
      ...processCreateParams(params)
    });
  };
  var ZodRecord = class _ZodRecord extends ZodType {
    get keySchema() {
      return this._def.keyType;
    }
    get valueSchema() {
      return this._def.valueType;
    }
    _parse(input) {
      const { status, ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.object) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.object,
          received: ctx.parsedType
        });
        return INVALID;
      }
      const pairs = [];
      const keyType = this._def.keyType;
      const valueType = this._def.valueType;
      for (const key in ctx.data) {
        pairs.push({
          key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, key)),
          value: valueType._parse(new ParseInputLazyPath(ctx, ctx.data[key], ctx.path, key)),
          alwaysSet: key in ctx.data
        });
      }
      if (ctx.common.async) {
        return ParseStatus.mergeObjectAsync(status, pairs);
      } else {
        return ParseStatus.mergeObjectSync(status, pairs);
      }
    }
    get element() {
      return this._def.valueType;
    }
    static create(first, second, third) {
      if (second instanceof ZodType) {
        return new _ZodRecord({
          keyType: first,
          valueType: second,
          typeName: ZodFirstPartyTypeKind.ZodRecord,
          ...processCreateParams(third)
        });
      }
      return new _ZodRecord({
        keyType: ZodString.create(),
        valueType: first,
        typeName: ZodFirstPartyTypeKind.ZodRecord,
        ...processCreateParams(second)
      });
    }
  };
  var ZodMap = class extends ZodType {
    get keySchema() {
      return this._def.keyType;
    }
    get valueSchema() {
      return this._def.valueType;
    }
    _parse(input) {
      const { status, ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.map) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.map,
          received: ctx.parsedType
        });
        return INVALID;
      }
      const keyType = this._def.keyType;
      const valueType = this._def.valueType;
      const pairs = [...ctx.data.entries()].map(([key, value], index) => {
        return {
          key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, [index, "key"])),
          value: valueType._parse(new ParseInputLazyPath(ctx, value, ctx.path, [index, "value"]))
        };
      });
      if (ctx.common.async) {
        const finalMap = /* @__PURE__ */ new Map();
        return Promise.resolve().then(async () => {
          for (const pair of pairs) {
            const key = await pair.key;
            const value = await pair.value;
            if (key.status === "aborted" || value.status === "aborted") {
              return INVALID;
            }
            if (key.status === "dirty" || value.status === "dirty") {
              status.dirty();
            }
            finalMap.set(key.value, value.value);
          }
          return { status: status.value, value: finalMap };
        });
      } else {
        const finalMap = /* @__PURE__ */ new Map();
        for (const pair of pairs) {
          const key = pair.key;
          const value = pair.value;
          if (key.status === "aborted" || value.status === "aborted") {
            return INVALID;
          }
          if (key.status === "dirty" || value.status === "dirty") {
            status.dirty();
          }
          finalMap.set(key.value, value.value);
        }
        return { status: status.value, value: finalMap };
      }
    }
  };
  ZodMap.create = (keyType, valueType, params) => {
    return new ZodMap({
      valueType,
      keyType,
      typeName: ZodFirstPartyTypeKind.ZodMap,
      ...processCreateParams(params)
    });
  };
  var ZodSet = class _ZodSet extends ZodType {
    _parse(input) {
      const { status, ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.set) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.set,
          received: ctx.parsedType
        });
        return INVALID;
      }
      const def = this._def;
      if (def.minSize !== null) {
        if (ctx.data.size < def.minSize.value) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: def.minSize.value,
            type: "set",
            inclusive: true,
            exact: false,
            message: def.minSize.message
          });
          status.dirty();
        }
      }
      if (def.maxSize !== null) {
        if (ctx.data.size > def.maxSize.value) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: def.maxSize.value,
            type: "set",
            inclusive: true,
            exact: false,
            message: def.maxSize.message
          });
          status.dirty();
        }
      }
      const valueType = this._def.valueType;
      function finalizeSet(elements2) {
        const parsedSet = /* @__PURE__ */ new Set();
        for (const element of elements2) {
          if (element.status === "aborted")
            return INVALID;
          if (element.status === "dirty")
            status.dirty();
          parsedSet.add(element.value);
        }
        return { status: status.value, value: parsedSet };
      }
      const elements = [...ctx.data.values()].map((item, i) => valueType._parse(new ParseInputLazyPath(ctx, item, ctx.path, i)));
      if (ctx.common.async) {
        return Promise.all(elements).then((elements2) => finalizeSet(elements2));
      } else {
        return finalizeSet(elements);
      }
    }
    min(minSize, message) {
      return new _ZodSet({
        ...this._def,
        minSize: { value: minSize, message: errorUtil.toString(message) }
      });
    }
    max(maxSize, message) {
      return new _ZodSet({
        ...this._def,
        maxSize: { value: maxSize, message: errorUtil.toString(message) }
      });
    }
    size(size, message) {
      return this.min(size, message).max(size, message);
    }
    nonempty(message) {
      return this.min(1, message);
    }
  };
  ZodSet.create = (valueType, params) => {
    return new ZodSet({
      valueType,
      minSize: null,
      maxSize: null,
      typeName: ZodFirstPartyTypeKind.ZodSet,
      ...processCreateParams(params)
    });
  };
  var ZodFunction = class _ZodFunction extends ZodType {
    constructor() {
      super(...arguments);
      this.validate = this.implement;
    }
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.function) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.function,
          received: ctx.parsedType
        });
        return INVALID;
      }
      function makeArgsIssue(args, error) {
        return makeIssue({
          data: args,
          path: ctx.path,
          errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
          issueData: {
            code: ZodIssueCode.invalid_arguments,
            argumentsError: error
          }
        });
      }
      function makeReturnsIssue(returns, error) {
        return makeIssue({
          data: returns,
          path: ctx.path,
          errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
          issueData: {
            code: ZodIssueCode.invalid_return_type,
            returnTypeError: error
          }
        });
      }
      const params = { errorMap: ctx.common.contextualErrorMap };
      const fn = ctx.data;
      if (this._def.returns instanceof ZodPromise) {
        const me = this;
        return OK(async function(...args) {
          const error = new ZodError([]);
          const parsedArgs = await me._def.args.parseAsync(args, params).catch((e) => {
            error.addIssue(makeArgsIssue(args, e));
            throw error;
          });
          const result = await Reflect.apply(fn, this, parsedArgs);
          const parsedReturns = await me._def.returns._def.type.parseAsync(result, params).catch((e) => {
            error.addIssue(makeReturnsIssue(result, e));
            throw error;
          });
          return parsedReturns;
        });
      } else {
        const me = this;
        return OK(function(...args) {
          const parsedArgs = me._def.args.safeParse(args, params);
          if (!parsedArgs.success) {
            throw new ZodError([makeArgsIssue(args, parsedArgs.error)]);
          }
          const result = Reflect.apply(fn, this, parsedArgs.data);
          const parsedReturns = me._def.returns.safeParse(result, params);
          if (!parsedReturns.success) {
            throw new ZodError([makeReturnsIssue(result, parsedReturns.error)]);
          }
          return parsedReturns.data;
        });
      }
    }
    parameters() {
      return this._def.args;
    }
    returnType() {
      return this._def.returns;
    }
    args(...items) {
      return new _ZodFunction({
        ...this._def,
        args: ZodTuple.create(items).rest(ZodUnknown.create())
      });
    }
    returns(returnType) {
      return new _ZodFunction({
        ...this._def,
        returns: returnType
      });
    }
    implement(func) {
      const validatedFunc = this.parse(func);
      return validatedFunc;
    }
    strictImplement(func) {
      const validatedFunc = this.parse(func);
      return validatedFunc;
    }
    static create(args, returns, params) {
      return new _ZodFunction({
        args: args ? args : ZodTuple.create([]).rest(ZodUnknown.create()),
        returns: returns || ZodUnknown.create(),
        typeName: ZodFirstPartyTypeKind.ZodFunction,
        ...processCreateParams(params)
      });
    }
  };
  var ZodLazy = class extends ZodType {
    get schema() {
      return this._def.getter();
    }
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      const lazySchema = this._def.getter();
      return lazySchema._parse({ data: ctx.data, path: ctx.path, parent: ctx });
    }
  };
  ZodLazy.create = (getter, params) => {
    return new ZodLazy({
      getter,
      typeName: ZodFirstPartyTypeKind.ZodLazy,
      ...processCreateParams(params)
    });
  };
  var ZodLiteral = class extends ZodType {
    _parse(input) {
      if (input.data !== this._def.value) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          received: ctx.data,
          code: ZodIssueCode.invalid_literal,
          expected: this._def.value
        });
        return INVALID;
      }
      return { status: "valid", value: input.data };
    }
    get value() {
      return this._def.value;
    }
  };
  ZodLiteral.create = (value, params) => {
    return new ZodLiteral({
      value,
      typeName: ZodFirstPartyTypeKind.ZodLiteral,
      ...processCreateParams(params)
    });
  };
  function createZodEnum(values, params) {
    return new ZodEnum({
      values,
      typeName: ZodFirstPartyTypeKind.ZodEnum,
      ...processCreateParams(params)
    });
  }
  var ZodEnum = class _ZodEnum extends ZodType {
    _parse(input) {
      if (typeof input.data !== "string") {
        const ctx = this._getOrReturnCtx(input);
        const expectedValues = this._def.values;
        addIssueToContext(ctx, {
          expected: util.joinValues(expectedValues),
          received: ctx.parsedType,
          code: ZodIssueCode.invalid_type
        });
        return INVALID;
      }
      if (!this._cache) {
        this._cache = new Set(this._def.values);
      }
      if (!this._cache.has(input.data)) {
        const ctx = this._getOrReturnCtx(input);
        const expectedValues = this._def.values;
        addIssueToContext(ctx, {
          received: ctx.data,
          code: ZodIssueCode.invalid_enum_value,
          options: expectedValues
        });
        return INVALID;
      }
      return OK(input.data);
    }
    get options() {
      return this._def.values;
    }
    get enum() {
      const enumValues = {};
      for (const val of this._def.values) {
        enumValues[val] = val;
      }
      return enumValues;
    }
    get Values() {
      const enumValues = {};
      for (const val of this._def.values) {
        enumValues[val] = val;
      }
      return enumValues;
    }
    get Enum() {
      const enumValues = {};
      for (const val of this._def.values) {
        enumValues[val] = val;
      }
      return enumValues;
    }
    extract(values, newDef = this._def) {
      return _ZodEnum.create(values, {
        ...this._def,
        ...newDef
      });
    }
    exclude(values, newDef = this._def) {
      return _ZodEnum.create(this.options.filter((opt) => !values.includes(opt)), {
        ...this._def,
        ...newDef
      });
    }
  };
  ZodEnum.create = createZodEnum;
  var ZodNativeEnum = class extends ZodType {
    _parse(input) {
      const nativeEnumValues = util.getValidEnumValues(this._def.values);
      const ctx = this._getOrReturnCtx(input);
      if (ctx.parsedType !== ZodParsedType.string && ctx.parsedType !== ZodParsedType.number) {
        const expectedValues = util.objectValues(nativeEnumValues);
        addIssueToContext(ctx, {
          expected: util.joinValues(expectedValues),
          received: ctx.parsedType,
          code: ZodIssueCode.invalid_type
        });
        return INVALID;
      }
      if (!this._cache) {
        this._cache = new Set(util.getValidEnumValues(this._def.values));
      }
      if (!this._cache.has(input.data)) {
        const expectedValues = util.objectValues(nativeEnumValues);
        addIssueToContext(ctx, {
          received: ctx.data,
          code: ZodIssueCode.invalid_enum_value,
          options: expectedValues
        });
        return INVALID;
      }
      return OK(input.data);
    }
    get enum() {
      return this._def.values;
    }
  };
  ZodNativeEnum.create = (values, params) => {
    return new ZodNativeEnum({
      values,
      typeName: ZodFirstPartyTypeKind.ZodNativeEnum,
      ...processCreateParams(params)
    });
  };
  var ZodPromise = class extends ZodType {
    unwrap() {
      return this._def.type;
    }
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.promise && ctx.common.async === false) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.promise,
          received: ctx.parsedType
        });
        return INVALID;
      }
      const promisified = ctx.parsedType === ZodParsedType.promise ? ctx.data : Promise.resolve(ctx.data);
      return OK(promisified.then((data) => {
        return this._def.type.parseAsync(data, {
          path: ctx.path,
          errorMap: ctx.common.contextualErrorMap
        });
      }));
    }
  };
  ZodPromise.create = (schema, params) => {
    return new ZodPromise({
      type: schema,
      typeName: ZodFirstPartyTypeKind.ZodPromise,
      ...processCreateParams(params)
    });
  };
  var ZodEffects = class extends ZodType {
    innerType() {
      return this._def.schema;
    }
    sourceType() {
      return this._def.schema._def.typeName === ZodFirstPartyTypeKind.ZodEffects ? this._def.schema.sourceType() : this._def.schema;
    }
    _parse(input) {
      const { status, ctx } = this._processInputParams(input);
      const effect = this._def.effect || null;
      const checkCtx = {
        addIssue: (arg) => {
          addIssueToContext(ctx, arg);
          if (arg.fatal) {
            status.abort();
          } else {
            status.dirty();
          }
        },
        get path() {
          return ctx.path;
        }
      };
      checkCtx.addIssue = checkCtx.addIssue.bind(checkCtx);
      if (effect.type === "preprocess") {
        const processed = effect.transform(ctx.data, checkCtx);
        if (ctx.common.async) {
          return Promise.resolve(processed).then(async (processed2) => {
            if (status.value === "aborted")
              return INVALID;
            const result = await this._def.schema._parseAsync({
              data: processed2,
              path: ctx.path,
              parent: ctx
            });
            if (result.status === "aborted")
              return INVALID;
            if (result.status === "dirty")
              return DIRTY(result.value);
            if (status.value === "dirty")
              return DIRTY(result.value);
            return result;
          });
        } else {
          if (status.value === "aborted")
            return INVALID;
          const result = this._def.schema._parseSync({
            data: processed,
            path: ctx.path,
            parent: ctx
          });
          if (result.status === "aborted")
            return INVALID;
          if (result.status === "dirty")
            return DIRTY(result.value);
          if (status.value === "dirty")
            return DIRTY(result.value);
          return result;
        }
      }
      if (effect.type === "refinement") {
        const executeRefinement = (acc) => {
          const result = effect.refinement(acc, checkCtx);
          if (ctx.common.async) {
            return Promise.resolve(result);
          }
          if (result instanceof Promise) {
            throw new Error("Async refinement encountered during synchronous parse operation. Use .parseAsync instead.");
          }
          return acc;
        };
        if (ctx.common.async === false) {
          const inner = this._def.schema._parseSync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          });
          if (inner.status === "aborted")
            return INVALID;
          if (inner.status === "dirty")
            status.dirty();
          executeRefinement(inner.value);
          return { status: status.value, value: inner.value };
        } else {
          return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((inner) => {
            if (inner.status === "aborted")
              return INVALID;
            if (inner.status === "dirty")
              status.dirty();
            return executeRefinement(inner.value).then(() => {
              return { status: status.value, value: inner.value };
            });
          });
        }
      }
      if (effect.type === "transform") {
        if (ctx.common.async === false) {
          const base = this._def.schema._parseSync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          });
          if (!isValid(base))
            return INVALID;
          const result = effect.transform(base.value, checkCtx);
          if (result instanceof Promise) {
            throw new Error(`Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.`);
          }
          return { status: status.value, value: result };
        } else {
          return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((base) => {
            if (!isValid(base))
              return INVALID;
            return Promise.resolve(effect.transform(base.value, checkCtx)).then((result) => ({
              status: status.value,
              value: result
            }));
          });
        }
      }
      util.assertNever(effect);
    }
  };
  ZodEffects.create = (schema, effect, params) => {
    return new ZodEffects({
      schema,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect,
      ...processCreateParams(params)
    });
  };
  ZodEffects.createWithPreprocess = (preprocess, schema, params) => {
    return new ZodEffects({
      schema,
      effect: { type: "preprocess", transform: preprocess },
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      ...processCreateParams(params)
    });
  };
  var ZodOptional = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType === ZodParsedType.undefined) {
        return OK(void 0);
      }
      return this._def.innerType._parse(input);
    }
    unwrap() {
      return this._def.innerType;
    }
  };
  ZodOptional.create = (type, params) => {
    return new ZodOptional({
      innerType: type,
      typeName: ZodFirstPartyTypeKind.ZodOptional,
      ...processCreateParams(params)
    });
  };
  var ZodNullable = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType === ZodParsedType.null) {
        return OK(null);
      }
      return this._def.innerType._parse(input);
    }
    unwrap() {
      return this._def.innerType;
    }
  };
  ZodNullable.create = (type, params) => {
    return new ZodNullable({
      innerType: type,
      typeName: ZodFirstPartyTypeKind.ZodNullable,
      ...processCreateParams(params)
    });
  };
  var ZodDefault = class extends ZodType {
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      let data = ctx.data;
      if (ctx.parsedType === ZodParsedType.undefined) {
        data = this._def.defaultValue();
      }
      return this._def.innerType._parse({
        data,
        path: ctx.path,
        parent: ctx
      });
    }
    removeDefault() {
      return this._def.innerType;
    }
  };
  ZodDefault.create = (type, params) => {
    return new ZodDefault({
      innerType: type,
      typeName: ZodFirstPartyTypeKind.ZodDefault,
      defaultValue: typeof params.default === "function" ? params.default : () => params.default,
      ...processCreateParams(params)
    });
  };
  var ZodCatch = class extends ZodType {
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      const newCtx = {
        ...ctx,
        common: {
          ...ctx.common,
          issues: []
        }
      };
      const result = this._def.innerType._parse({
        data: newCtx.data,
        path: newCtx.path,
        parent: {
          ...newCtx
        }
      });
      if (isAsync(result)) {
        return result.then((result2) => {
          return {
            status: "valid",
            value: result2.status === "valid" ? result2.value : this._def.catchValue({
              get error() {
                return new ZodError(newCtx.common.issues);
              },
              input: newCtx.data
            })
          };
        });
      } else {
        return {
          status: "valid",
          value: result.status === "valid" ? result.value : this._def.catchValue({
            get error() {
              return new ZodError(newCtx.common.issues);
            },
            input: newCtx.data
          })
        };
      }
    }
    removeCatch() {
      return this._def.innerType;
    }
  };
  ZodCatch.create = (type, params) => {
    return new ZodCatch({
      innerType: type,
      typeName: ZodFirstPartyTypeKind.ZodCatch,
      catchValue: typeof params.catch === "function" ? params.catch : () => params.catch,
      ...processCreateParams(params)
    });
  };
  var ZodNaN = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.nan) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.nan,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return { status: "valid", value: input.data };
    }
  };
  ZodNaN.create = (params) => {
    return new ZodNaN({
      typeName: ZodFirstPartyTypeKind.ZodNaN,
      ...processCreateParams(params)
    });
  };
  var BRAND = /* @__PURE__ */ Symbol("zod_brand");
  var ZodBranded = class extends ZodType {
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      const data = ctx.data;
      return this._def.type._parse({
        data,
        path: ctx.path,
        parent: ctx
      });
    }
    unwrap() {
      return this._def.type;
    }
  };
  var ZodPipeline = class _ZodPipeline extends ZodType {
    _parse(input) {
      const { status, ctx } = this._processInputParams(input);
      if (ctx.common.async) {
        const handleAsync = async () => {
          const inResult = await this._def.in._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          });
          if (inResult.status === "aborted")
            return INVALID;
          if (inResult.status === "dirty") {
            status.dirty();
            return DIRTY(inResult.value);
          } else {
            return this._def.out._parseAsync({
              data: inResult.value,
              path: ctx.path,
              parent: ctx
            });
          }
        };
        return handleAsync();
      } else {
        const inResult = this._def.in._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (inResult.status === "aborted")
          return INVALID;
        if (inResult.status === "dirty") {
          status.dirty();
          return {
            status: "dirty",
            value: inResult.value
          };
        } else {
          return this._def.out._parseSync({
            data: inResult.value,
            path: ctx.path,
            parent: ctx
          });
        }
      }
    }
    static create(a, b) {
      return new _ZodPipeline({
        in: a,
        out: b,
        typeName: ZodFirstPartyTypeKind.ZodPipeline
      });
    }
  };
  var ZodReadonly = class extends ZodType {
    _parse(input) {
      const result = this._def.innerType._parse(input);
      const freeze = (data) => {
        if (isValid(data)) {
          data.value = Object.freeze(data.value);
        }
        return data;
      };
      return isAsync(result) ? result.then((data) => freeze(data)) : freeze(result);
    }
    unwrap() {
      return this._def.innerType;
    }
  };
  ZodReadonly.create = (type, params) => {
    return new ZodReadonly({
      innerType: type,
      typeName: ZodFirstPartyTypeKind.ZodReadonly,
      ...processCreateParams(params)
    });
  };
  function cleanParams(params, data) {
    const p = typeof params === "function" ? params(data) : typeof params === "string" ? { message: params } : params;
    const p2 = typeof p === "string" ? { message: p } : p;
    return p2;
  }
  function custom(check, _params = {}, fatal) {
    if (check)
      return ZodAny.create().superRefine((data, ctx) => {
        var _a, _b;
        const r = check(data);
        if (r instanceof Promise) {
          return r.then((r2) => {
            var _a2, _b2;
            if (!r2) {
              const params = cleanParams(_params, data);
              const _fatal = (_b2 = (_a2 = params.fatal) != null ? _a2 : fatal) != null ? _b2 : true;
              ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
            }
          });
        }
        if (!r) {
          const params = cleanParams(_params, data);
          const _fatal = (_b = (_a = params.fatal) != null ? _a : fatal) != null ? _b : true;
          ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
        }
        return;
      });
    return ZodAny.create();
  }
  var late = {
    object: ZodObject.lazycreate
  };
  var ZodFirstPartyTypeKind;
  (function(ZodFirstPartyTypeKind2) {
    ZodFirstPartyTypeKind2["ZodString"] = "ZodString";
    ZodFirstPartyTypeKind2["ZodNumber"] = "ZodNumber";
    ZodFirstPartyTypeKind2["ZodNaN"] = "ZodNaN";
    ZodFirstPartyTypeKind2["ZodBigInt"] = "ZodBigInt";
    ZodFirstPartyTypeKind2["ZodBoolean"] = "ZodBoolean";
    ZodFirstPartyTypeKind2["ZodDate"] = "ZodDate";
    ZodFirstPartyTypeKind2["ZodSymbol"] = "ZodSymbol";
    ZodFirstPartyTypeKind2["ZodUndefined"] = "ZodUndefined";
    ZodFirstPartyTypeKind2["ZodNull"] = "ZodNull";
    ZodFirstPartyTypeKind2["ZodAny"] = "ZodAny";
    ZodFirstPartyTypeKind2["ZodUnknown"] = "ZodUnknown";
    ZodFirstPartyTypeKind2["ZodNever"] = "ZodNever";
    ZodFirstPartyTypeKind2["ZodVoid"] = "ZodVoid";
    ZodFirstPartyTypeKind2["ZodArray"] = "ZodArray";
    ZodFirstPartyTypeKind2["ZodObject"] = "ZodObject";
    ZodFirstPartyTypeKind2["ZodUnion"] = "ZodUnion";
    ZodFirstPartyTypeKind2["ZodDiscriminatedUnion"] = "ZodDiscriminatedUnion";
    ZodFirstPartyTypeKind2["ZodIntersection"] = "ZodIntersection";
    ZodFirstPartyTypeKind2["ZodTuple"] = "ZodTuple";
    ZodFirstPartyTypeKind2["ZodRecord"] = "ZodRecord";
    ZodFirstPartyTypeKind2["ZodMap"] = "ZodMap";
    ZodFirstPartyTypeKind2["ZodSet"] = "ZodSet";
    ZodFirstPartyTypeKind2["ZodFunction"] = "ZodFunction";
    ZodFirstPartyTypeKind2["ZodLazy"] = "ZodLazy";
    ZodFirstPartyTypeKind2["ZodLiteral"] = "ZodLiteral";
    ZodFirstPartyTypeKind2["ZodEnum"] = "ZodEnum";
    ZodFirstPartyTypeKind2["ZodEffects"] = "ZodEffects";
    ZodFirstPartyTypeKind2["ZodNativeEnum"] = "ZodNativeEnum";
    ZodFirstPartyTypeKind2["ZodOptional"] = "ZodOptional";
    ZodFirstPartyTypeKind2["ZodNullable"] = "ZodNullable";
    ZodFirstPartyTypeKind2["ZodDefault"] = "ZodDefault";
    ZodFirstPartyTypeKind2["ZodCatch"] = "ZodCatch";
    ZodFirstPartyTypeKind2["ZodPromise"] = "ZodPromise";
    ZodFirstPartyTypeKind2["ZodBranded"] = "ZodBranded";
    ZodFirstPartyTypeKind2["ZodPipeline"] = "ZodPipeline";
    ZodFirstPartyTypeKind2["ZodReadonly"] = "ZodReadonly";
  })(ZodFirstPartyTypeKind || (ZodFirstPartyTypeKind = {}));
  var instanceOfType = (cls, params = {
    message: `Input not instance of ${cls.name}`
  }) => custom((data) => data instanceof cls, params);
  var stringType = ZodString.create;
  var numberType = ZodNumber.create;
  var nanType = ZodNaN.create;
  var bigIntType = ZodBigInt.create;
  var booleanType = ZodBoolean.create;
  var dateType = ZodDate.create;
  var symbolType = ZodSymbol.create;
  var undefinedType = ZodUndefined.create;
  var nullType = ZodNull.create;
  var anyType = ZodAny.create;
  var unknownType = ZodUnknown.create;
  var neverType = ZodNever.create;
  var voidType = ZodVoid.create;
  var arrayType = ZodArray.create;
  var objectType = ZodObject.create;
  var strictObjectType = ZodObject.strictCreate;
  var unionType = ZodUnion.create;
  var discriminatedUnionType = ZodDiscriminatedUnion.create;
  var intersectionType = ZodIntersection.create;
  var tupleType = ZodTuple.create;
  var recordType = ZodRecord.create;
  var mapType = ZodMap.create;
  var setType = ZodSet.create;
  var functionType = ZodFunction.create;
  var lazyType = ZodLazy.create;
  var literalType = ZodLiteral.create;
  var enumType = ZodEnum.create;
  var nativeEnumType = ZodNativeEnum.create;
  var promiseType = ZodPromise.create;
  var effectsType = ZodEffects.create;
  var optionalType = ZodOptional.create;
  var nullableType = ZodNullable.create;
  var preprocessType = ZodEffects.createWithPreprocess;
  var pipelineType = ZodPipeline.create;
  var ostring = () => stringType().optional();
  var onumber = () => numberType().optional();
  var oboolean = () => booleanType().optional();
  var coerce = {
    string: ((arg) => ZodString.create({ ...arg, coerce: true })),
    number: ((arg) => ZodNumber.create({ ...arg, coerce: true })),
    boolean: ((arg) => ZodBoolean.create({
      ...arg,
      coerce: true
    })),
    bigint: ((arg) => ZodBigInt.create({ ...arg, coerce: true })),
    date: ((arg) => ZodDate.create({ ...arg, coerce: true }))
  };
  var NEVER = INVALID;

  // node_modules/@x12i/audit-contracts/dist/redact.js
  var SECRET_FIELD = /token|password|passwd|secret|credential|authorization|cookie|bearer|api[-_]?key|storage[-_]?key|access[-_]?key|private[-_]?key|ssn|email|phone|address|dateofbirth|\bdob\b/i;
  var EMAIL_VALUE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
  var BEARER_VALUE = /bearer\s+[A-Za-z0-9._~+/=-]{8,}/gi;
  var SECRET_VALUE = /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}|AKIA[0-9A-Z]{16}|(?:sk|rk)_(?:live|test)_[A-Za-z0-9]+|xox[baprs]-[A-Za-z0-9-]{10,}/g;
  var REDACTED = "[REDACTED]";
  function redactString(value) {
    return value.replace(BEARER_VALUE, REDACTED).replace(SECRET_VALUE, REDACTED).replace(EMAIL_VALUE, REDACTED);
  }
  function redactPointer(value) {
    const scrubbed = redactString(value);
    if (scrubbed !== value)
      return REDACTED;
    if (!/^https?:\/\//i.test(value))
      return value;
    try {
      const url = new URL(value);
      for (const name of [...url.searchParams.keys()]) {
        if (SECRET_FIELD.test(name))
          url.searchParams.delete(name);
      }
      return url.toString();
    } catch (e) {
      return REDACTED;
    }
  }
  function redactRecord(value, depth = 0) {
    if (depth > 6)
      return REDACTED;
    if (typeof value === "string")
      return redactString(value);
    if (typeof value === "number" || typeof value === "boolean" || value === null)
      return value;
    if (Array.isArray(value))
      return value.slice(0, 50).map((entry) => redactRecord(entry, depth + 1));
    if (typeof value === "object" && value) {
      const out = {};
      for (const [key, entry] of Object.entries(value)) {
        if (SECRET_FIELD.test(key))
          continue;
        out[key] = redactRecord(entry, depth + 1);
      }
      return out;
    }
    return void 0;
  }

  // node_modules/@x12i/audit-contracts/dist/index.js
  var SCHEMA_VERSION = 1;
  var MAX_FACT_BYTES = 16 * 1024;
  var MAX_RELATED = 20;
  var MAX_PAGE_SIZE = 100;
  var ERROR_CODES = [
    "AUTH_REQUIRED",
    "NOT_FOUND",
    "FORBIDDEN",
    "VALIDATION_FAILED",
    "RESYNC_REQUIRED",
    "RATE_LIMITED",
    "DEGRADED_DEPENDENCY",
    "INTEGRITY"
  ];
  var errorCodeSchema = external_exports.enum(ERROR_CODES);
  var errorEnvelopeSchema = external_exports.object({
    error: external_exports.object({
      code: errorCodeSchema,
      message: external_exports.string(),
      requestId: external_exports.string().optional()
    })
  });
  var safeId = external_exports.string().min(1).max(256).regex(/^[^\s\u0000-\u001f]+$/, "unsafe identifier");
  var itemRefSchema = external_exports.object({
    app: safeId,
    kind: safeId,
    id: safeId
  }).strict();
  var actorKindSchema = external_exports.enum(["HUMAN", "SERVICE", "AGENT"]);
  var governanceTargetKindSchema = external_exports.enum(["AGENT", "SERVICE"]);
  var governanceModeSchema = external_exports.enum(["pause", "revoke"]);
  var policyTierSchema = external_exports.enum(["OBSERVE", "STAGE", "OPERATE"]);
  var actorSchema = external_exports.object({
    principalId: safeId,
    ownerId: safeId.optional(),
    delegatedBy: safeId.optional(),
    delegatedByKind: external_exports.enum(["human", "org"]).optional(),
    policyTier: policyTierSchema.optional(),
    planHash: safeId.optional()
  }).strict();
  var governanceActionSchema = external_exports.object({
    scope: external_exports.string().min(1).max(128),
    targetId: safeId,
    targetActorKind: governanceTargetKindSchema,
    mode: governanceModeSchema,
    reason: external_exports.string().min(1).max(512)
  }).strict();
  var operationPhaseSchema = external_exports.enum(["PLANNED", "APPROVED", "EXECUTED", "FAILED", "UNDONE"]);
  var reversibilityClassSchema = external_exports.enum(["POINTER_SWAP", "COMPENSABLE", "RESTORE_REQUIRED", "IRREVERSIBLE"]);
  var diffLeafSchema = external_exports.union([external_exports.string().max(256), external_exports.number().finite(), external_exports.boolean(), external_exports.null()]);
  var beforeDiffSchema = external_exports.record(external_exports.string().min(1).max(64), external_exports.union([diffLeafSchema, external_exports.record(external_exports.string().min(1).max(64), diffLeafSchema)])).refine((value) => Object.keys(value).length <= 30, "beforeDiff is too large");
  var reversibilitySchema = external_exports.object({
    class: reversibilityClassSchema,
    checkpointRef: safeId.optional(),
    beforeDiff: beforeDiffSchema.optional()
  }).strict();
  var sourceSchema = external_exports.object({
    producerId: safeId,
    sourceId: safeId,
    commitRef: safeId.optional(),
    eventId: safeId.optional()
  }).strict();
  var relatedRefSchema = external_exports.object({
    role: external_exports.string().min(1).max(64),
    ref: itemRefSchema
  }).strict();
  var revisionRefsSchema = external_exports.object({
    before: safeId.optional(),
    after: safeId.optional(),
    restoredFrom: safeId.optional()
  }).strict();
  var MAX_METADATA_LIST = 50;
  var countSchema = external_exports.number().int().nonnegative().max(1e9);
  var sha256Schema = external_exports.string().regex(/^[a-f0-9]{64}$/, "expected sha256 hex");
  var complianceIdentityTypeSchema = external_exports.enum(["user", "account", "organization", "service", "agent"]);
  var accessReviewTotalsSchema = external_exports.object({
    retained: countSchema,
    modified: countSchema,
    revoked: countSchema
  }).strict();
  var complianceAccessReviewSignedSchema = external_exports.object({
    reviewId: safeId,
    scope: external_exports.string().min(1).max(128),
    reviewerId: safeId,
    totals: accessReviewTotalsSchema,
    snapshotHash: sha256Schema
  }).strict();
  var complianceCredentialRotatedSchema = external_exports.object({
    targetPrincipalId: safeId,
    identityType: complianceIdentityTypeSchema,
    rotatedBy: safeId
  }).strict();
  var compliancePrincipalOffboardedSchema = external_exports.object({
    principalId: safeId,
    revokedSessions: countSchema,
    revokedAgentGrants: countSchema,
    flaggedOrphanedServices: countSchema
  }).strict();
  var complianceTenantDeletedSchema = external_exports.object({
    tenantId: safeId,
    orgId: safeId,
    destroyedResources: external_exports.array(safeId).max(MAX_METADATA_LIST),
    certificateHash: sha256Schema
  }).strict();
  var metadataLeafSchema = external_exports.union([
    external_exports.string().max(512),
    external_exports.number().finite(),
    external_exports.boolean(),
    external_exports.array(external_exports.string().max(256)).max(MAX_METADATA_LIST)
  ]);
  var metadataSchema = external_exports.record(external_exports.string().min(1).max(64), external_exports.union([metadataLeafSchema, accessReviewTotalsSchema])).superRefine((record, ctx) => {
    for (const [key, value] of Object.entries(record)) {
      if (value && typeof value === "object" && !Array.isArray(value) && key !== "totals") {
        ctx.addIssue({
          code: external_exports.ZodIssueCode.custom,
          message: "nested metadata is only valid for totals",
          path: [key]
        });
      }
    }
  });
  var categorySchema = external_exports.enum(["change", "attempt", "security"]);
  var isoTime = external_exports.string().refine((value) => {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value))
      return false;
    return !Number.isNaN(Date.parse(value));
  }, "expected UTC ISO-8601 time");
  var factDraftSchema = external_exports.object({
    schemaVersion: external_exports.literal(SCHEMA_VERSION),
    source: sourceSchema,
    type: external_exports.string().regex(/^[a-z][a-z0-9._]{0,127}$/),
    eventVersion: external_exports.number().int().positive().max(1e4),
    category: categorySchema,
    outcome: external_exports.string().regex(/^[a-z][a-z0-9_-]{0,63}$/),
    orgId: safeId,
    workspaceId: safeId.nullable(),
    appId: safeId,
    actorKind: actorKindSchema,
    actor: actorSchema,
    affectedActorRefs: external_exports.array(safeId).max(20).optional(),
    workSessionId: safeId.optional(),
    requestId: safeId.optional(),
    operationId: safeId.optional(),
    correlationId: safeId.optional(),
    parentEventId: safeId.optional(),
    phase: operationPhaseSchema.optional(),
    approverId: safeId.optional(),
    reversibility: reversibilitySchema.optional(),
    traceId: safeId.optional(),
    causationId: safeId.optional(),
    channel: external_exports.enum(["rest", "mcp", "job", "internal", "import", "admin"]).optional(),
    subject: itemRefSchema,
    related: external_exports.array(relatedRefSchema).max(MAX_RELATED).optional(),
    revisions: revisionRefsSchema.optional(),
    occurredAt: isoTime,
    recordedAt: isoTime,
    action: external_exports.string().min(1).max(128).optional(),
    metadata: metadataSchema.optional(),
    sensitivity: external_exports.enum(["standard", "sensitive"]).optional(),
    retentionClass: external_exports.string().min(1).max(64).optional(),
    evidenceRef: safeId.optional(),
    displayKey: external_exports.string().min(1).max(128).optional()
  }).strict();
  var scopeSchema = external_exports.discriminatedUnion("kind", [
    external_exports.object({ kind: external_exports.literal("workspace"), workspaceId: safeId }).strict(),
    external_exports.object({
      kind: external_exports.literal("organization"),
      include: external_exports.enum(["org", "workspace", "both"])
    }).strict()
  ]);
  var userFilterSchema = external_exports.object({
    relation: external_exports.enum(["me", "performed", "delegated", "affected"]),
    id: safeId.optional()
  }).strict();
  var activityQuerySchema = external_exports.object({
    scope: scopeSchema,
    item: itemRefSchema.optional(),
    appIds: external_exports.array(safeId).max(20).optional(),
    user: userFilterSchema.optional(),
    sessionId: safeId.optional(),
    types: external_exports.array(external_exports.string().min(1).max(128)).max(50).optional(),
    from: isoTime.optional(),
    to: isoTime.optional(),
    limit: external_exports.number().int().min(1).max(MAX_PAGE_SIZE).optional(),
    cursor: external_exports.string().min(1).max(4096).optional()
  }).strict();
  var auditQuerySchema = activityQuerySchema.extend({
    category: categorySchema.optional(),
    outcome: external_exports.string().min(1).max(64).optional(),
    traceId: safeId.optional(),
    requestId: safeId.optional(),
    operationId: safeId.optional(),
    correlationId: safeId.optional(),
    planHash: safeId.optional()
  }).strict();
  var activityEntrySchema = external_exports.object({
    id: external_exports.string(),
    type: external_exports.string(),
    displayKey: external_exports.string(),
    parameters: external_exports.record(external_exports.unknown()),
    occurredAt: external_exports.string(),
    actorLabel: external_exports.string().optional(),
    subjectLabel: external_exports.string().optional(),
    revisionLinks: revisionRefsSchema.optional()
  }).strict();
  var coverageSchema = external_exports.object({
    status: external_exports.enum(["tracked", "partial"]),
    trackedFrom: isoTime.optional()
  }).strict();
  var activityPageSchema = external_exports.object({
    items: external_exports.array(activityEntrySchema),
    nextCursor: external_exports.string().optional(),
    freshness: external_exports.enum(["current", "catchingUp"]).optional(),
    coverage: coverageSchema.optional()
  }).strict();
  var auditFactSchema = external_exports.object({
    id: external_exports.string(),
    schemaVersion: external_exports.literal(SCHEMA_VERSION),
    source: sourceSchema,
    type: external_exports.string(),
    eventVersion: external_exports.number(),
    category: categorySchema,
    outcome: external_exports.string(),
    orgId: external_exports.string(),
    workspaceId: external_exports.string().nullable(),
    appId: external_exports.string(),
    actorKind: actorKindSchema,
    actor: actorSchema,
    affectedActorRefs: external_exports.array(external_exports.string()).optional(),
    workSessionId: external_exports.string().optional(),
    requestId: external_exports.string().optional(),
    operationId: external_exports.string().optional(),
    correlationId: external_exports.string().optional(),
    parentEventId: external_exports.string().optional(),
    phase: operationPhaseSchema.optional(),
    approverId: external_exports.string().optional(),
    reversibility: reversibilitySchema.optional(),
    traceId: external_exports.string().optional(),
    causationId: external_exports.string().optional(),
    channel: external_exports.string().optional(),
    subject: itemRefSchema,
    related: external_exports.array(relatedRefSchema).optional(),
    revisions: revisionRefsSchema.optional(),
    occurredAt: external_exports.string(),
    recordedAt: external_exports.string(),
    ingestedAt: external_exports.string(),
    action: external_exports.string().optional(),
    metadata: metadataSchema.optional(),
    sensitivity: external_exports.enum(["standard", "sensitive"]).optional(),
    retentionClass: external_exports.string().optional(),
    evidenceRef: external_exports.string().optional(),
    displayKey: external_exports.string().optional()
  }).strict();
  var auditPageSchema = external_exports.object({
    items: external_exports.array(auditFactSchema),
    nextCursor: external_exports.string().optional(),
    freshness: external_exports.enum(["current", "catchingUp"]).optional(),
    coverage: coverageSchema.optional()
  }).strict();
  var undoStatusSchema = external_exports.enum(["AVAILABLE", "UNDONE", "SUPERSEDED", "IRREVERSIBLE", "PENDING"]);
  var operationPhasePointSchema = external_exports.object({
    eventId: external_exports.string(),
    type: external_exports.string(),
    occurredAt: external_exports.string(),
    actorId: external_exports.string(),
    actorKind: actorKindSchema
  }).strict();
  var operationSummarySchema = external_exports.object({
    operationId: external_exports.string(),
    correlationId: external_exports.string().optional(),
    planHash: external_exports.string().optional(),
    approverId: external_exports.string().optional(),
    planned: operationPhasePointSchema.optional(),
    approved: operationPhasePointSchema.optional(),
    executed: operationPhasePointSchema.optional(),
    failed: operationPhasePointSchema.optional(),
    undone: operationPhasePointSchema.optional(),
    undoStatus: undoStatusSchema,
    reversibility: reversibilitySchema.optional()
  }).strict();
  var operationTimelineSchema = operationSummarySchema.extend({ events: external_exports.array(auditFactSchema) }).strict();
  var operationListSchema = external_exports.object({
    items: external_exports.array(operationSummarySchema),
    nextCursor: external_exports.string().optional()
  }).strict();
  var retentionUpdateSchema = external_exports.object({
    retentionDays: external_exports.number().int().min(1).max(3650)
  }).strict();
  var retentionPolicyViewSchema = external_exports.object({
    retentionDays: external_exports.number().int(),
    configured: external_exports.boolean(),
    updatedAt: external_exports.string().optional()
  }).strict();
  var chainVerificationSchema = external_exports.object({
    ok: external_exports.boolean(),
    checked: external_exports.number().int().nonnegative(),
    gaps: external_exports.number().int().nonnegative(),
    headHash: external_exports.string().nullable(),
    nextAfter: external_exports.number().int().optional(),
    brokenAt: external_exports.object({
      factId: external_exports.string(),
      position: external_exports.number().int(),
      reason: external_exports.string()
    }).strict().optional()
  }).strict();
  var drillProofSchema = external_exports.object({
    found: external_exports.boolean(),
    eventId: external_exports.string().optional(),
    occurredAt: external_exports.string().optional(),
    rtoSeconds: external_exports.number().optional(),
    rpoSeconds: external_exports.number().optional(),
    result: external_exports.enum(["pass", "fail"]).optional(),
    actorId: external_exports.string().optional(),
    badge: external_exports.string().optional()
  }).strict();
  var pauseStateSchema = external_exports.object({
    active: external_exports.boolean(),
    mode: governanceModeSchema.optional(),
    scope: external_exports.string().optional(),
    targetId: external_exports.string().optional(),
    targetActorKind: governanceTargetKindSchema.optional(),
    reason: external_exports.string().optional(),
    eventId: external_exports.string().optional(),
    occurredAt: external_exports.string().optional(),
    actorId: external_exports.string().optional()
  }).strict();
  var exportCreateSchema = external_exports.object({
    format: external_exports.enum(["ndjson", "csv"]),
    purpose: external_exports.string().min(1).max(128),
    idempotencyKey: safeId.optional(),
    query: auditQuerySchema.omit({ cursor: true, limit: true })
  }).strict();
  var exportManifestSchema = external_exports.object({
    schemaVersion: external_exports.literal(SCHEMA_VERSION),
    format: external_exports.enum(["ndjson", "csv"]),
    generatedAt: isoTime,
    purpose: external_exports.string(),
    filters: external_exports.unknown(),
    scope: external_exports.unknown(),
    coverage: coverageSchema.optional(),
    checksum: external_exports.string(),
    orgId: external_exports.string().optional(),
    chainHead: external_exports.string().optional(),
    chainPosition: external_exports.number().int().nonnegative().optional(),
    signature: external_exports.string().regex(/^[a-f0-9]{64}$/).optional(),
    signatureAlg: external_exports.literal("HMAC-SHA256").optional()
  }).strict();
  var exportJobSchema = external_exports.object({
    jobId: external_exports.string(),
    status: external_exports.enum(["queued", "ready", "failed", "expired"]),
    expiresAt: external_exports.string().optional(),
    failureReason: external_exports.string().optional(),
    manifest: exportManifestSchema.optional()
  }).strict();
  var catalogueEventSchema = external_exports.object({
    type: external_exports.string().regex(/^[a-z][a-z0-9._]{0,127}$/),
    eventVersion: external_exports.number().int().positive(),
    category: categorySchema,
    displayKey: external_exports.string().min(1).max(128),
    allowedFields: external_exports.array(external_exports.string().min(1).max(64)).max(50),
    sensitivity: external_exports.enum(["standard", "sensitive"]).optional(),
    retentionClass: external_exports.string().min(1).max(64).optional()
  }).strict();
  var producerManifestSchema = external_exports.object({
    producerId: safeId,
    events: external_exports.array(catalogueEventSchema).min(1)
  }).strict();

  // node_modules/@x12i/handoff-client/dist/redact.js
  var REDACTED2 = "[REDACTED]";
  function fieldMatches(key, fields) {
    if (!(fields == null ? void 0 : fields.length))
      return false;
    const lower = key.toLowerCase();
    return fields.some((field) => {
      if (typeof field === "string")
        return lower === field.toLowerCase();
      field.lastIndex = 0;
      return field.test(key);
    });
  }
  function prefixToken(prefix) {
    const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`${escaped}[A-Za-z0-9._~+/=-]*`, "g");
  }
  function applyValuePatterns(value, patterns) {
    var _a;
    let out = value;
    for (const pattern of (_a = patterns.redactValues) != null ? _a : []) {
      if (typeof pattern === "string") {
        if (!pattern)
          continue;
        out = out.replace(prefixToken(pattern), REDACTED2);
        continue;
      }
      pattern.lastIndex = 0;
      out = out.replace(pattern, REDACTED2);
    }
    return out;
  }
  function walkValues(value, patterns, depth) {
    if (typeof value === "string")
      return applyValuePatterns(value, patterns);
    if (depth > 6)
      return REDACTED2;
    if (typeof value === "number" || typeof value === "boolean" || value === null)
      return value;
    if (Array.isArray(value))
      return value.map((entry) => walkValues(entry, patterns, depth + 1));
    if (typeof value === "object" && value) {
      const out = {};
      for (const [key, entry] of Object.entries(value))
        out[key] = walkValues(entry, patterns, depth + 1);
      return out;
    }
    return void 0;
  }
  function dropHostFields(value, patterns, depth) {
    if (depth > 6 || !value || typeof value !== "object")
      return value;
    if (Array.isArray(value))
      return value.slice(0, 50).map((entry) => dropHostFields(entry, patterns, depth + 1));
    const out = {};
    for (const [key, entry] of Object.entries(value)) {
      if (fieldMatches(key, patterns.redactFields))
        continue;
      out[key] = dropHostFields(entry, patterns, depth + 1);
    }
    return out;
  }
  function redactForFile(value, patterns = {}) {
    const prepared = typeof value === "string" || value == null || typeof value !== "object" ? value : dropHostFields(value, patterns, 0);
    return walkValues(redactRecord(prepared), patterns, 0);
  }
  function redactFileString(value, patterns = {}) {
    const redacted = redactForFile(value, patterns);
    return typeof redacted === "string" ? redacted : "";
  }
  function redactFileRecord(value, patterns = {}) {
    const redacted = redactForFile(value != null ? value : {}, patterns);
    if (!redacted || typeof redacted !== "object" || Array.isArray(redacted))
      return {};
    return redacted;
  }
  function redactEndpoint(value, patterns = {}) {
    return redactFileString(redactPointer(value), patterns);
  }

  // node_modules/@x12i/handoff-client/dist/markdown.js
  async function sha256Hex(value) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  function fileSlug(label) {
    const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
    return slug || "task";
  }
  function downloadName(kind, label, id) {
    const shortId = id.replace(/[^a-z0-9]/gi, "").slice(-6).toLowerCase();
    const prefix = kind === "plan" ? "agent-plan" : "agent-task";
    return `${prefix}-${fileSlug(label)}-${shortId}.md`;
  }
  var TIER_RANK = { OBSERVE: 0, STAGE: 1, OPERATE: 2 };
  function callerTier(tier) {
    return tier && tier in TIER_RANK ? tier : "OBSERVE";
  }
  function tierAllows(caller, mutating, min) {
    if (mutating && caller === "OBSERVE")
      return false;
    const required = min != null ? min : mutating ? "STAGE" : "OBSERVE";
    if (!(required in TIER_RANK))
      return false;
    return TIER_RANK[caller] >= TIER_RANK[required];
  }
  function listed(name, allow) {
    if (!allow)
      return true;
    return allow.includes(name);
  }
  function personPerforms(name, description) {
    const clean = description.replace(/\s+/g, " ").trim();
    const detail = clean ? `: ${clean}` : "";
    return `A person performs \`${name}\`${detail}. The agent does not call it.`;
  }
  function keepLine(value) {
    return value.trim().length > 0;
  }
  function resolveCapabilities(manifest, subject, context = {}) {
    var _a, _b, _c, _d, _e;
    const patterns = (_a = context.redaction) != null ? _a : {};
    const caller = callerTier(context.policyTier);
    const runtime = ((_b = context.guidelines) != null ? _b : []).map((line) => redactFileString(line, patterns)).filter(keepLine);
    const entity = manifest == null ? void 0 : manifest.entities[subject.kind];
    if (!manifest || !entity) {
      return { mcp: [], cli: [], guidelines: runtime, toolCount: 0, registered: false, names: [] };
    }
    const human = [];
    const names = [];
    let registered = false;
    const mcp = ((_c = manifest.mcpServers) != null ? _c : []).filter((server) => !entity.mcpServerIds || entity.mcpServerIds.includes(server.id)).map((server) => {
      const tools = server.tools.flatMap((tool) => {
        var _a2;
        if (entity.mcpToolNames && !entity.mcpToolNames.includes(tool.name))
          return [];
        registered = true;
        const name = redactFileString(tool.name, patterns);
        const description = redactFileString(tool.description, patterns);
        if (((_a2 = tool.performer) != null ? _a2 : "agent") === "human") {
          human.push(personPerforms(name, description));
          return [];
        }
        if (!listed(tool.name, context.allowTools))
          return [];
        if (!tierAllows(caller, tool.mutating, tool.minPolicyTier))
          return [];
        names.push(name);
        return [{ name, description, mutating: tool.mutating }];
      });
      const authHint = server.authHint ? redactFileString(server.authHint, patterns) : void 0;
      return {
        name: redactFileString(server.name, patterns),
        transport: redactFileString(server.transport, patterns),
        endpointOrPackage: redactEndpoint(server.endpointOrPackage, patterns),
        authHint: authHint && keepLine(authHint) ? authHint : void 0,
        tools
      };
    }).filter((server) => server.tools.length > 0);
    const cli = ((_d = manifest.cliTools) != null ? _d : []).filter((tool) => !entity.cliToolIds || entity.cliToolIds.includes(tool.id)).map((tool) => {
      const commands = tool.commands.flatMap((command) => {
        var _a2;
        if (entity.cliCommands && !entity.cliCommands.includes(command.command))
          return [];
        registered = true;
        const name = redactFileString(command.command, patterns);
        const description = redactFileString(command.description, patterns);
        if (((_a2 = command.performer) != null ? _a2 : "agent") === "human") {
          human.push(personPerforms(name, description));
          return [];
        }
        if (!listed(command.command, context.allowCommands))
          return [];
        if (!tierAllows(caller, command.mutating, command.minPolicyTier))
          return [];
        names.push(name);
        return [{ name, description, mutating: command.mutating }];
      });
      const authHint = tool.authHint ? redactFileString(tool.authHint, patterns) : void 0;
      return {
        binary: redactFileString(tool.binary, patterns),
        authHint: authHint && keepLine(authHint) ? authHint : void 0,
        commands
      };
    }).filter((tool) => tool.commands.length > 0);
    const manifestGuidelines = ((_e = entity.agentGuidelines) != null ? _e : []).map((line) => redactFileString(line, patterns)).filter(keepLine);
    return {
      mcp,
      cli,
      guidelines: [...manifestGuidelines, ...human, ...runtime],
      tier: entity.requiredPolicyTier,
      toolCount: names.length,
      registered,
      names
    };
  }
  function toolLines(resolved) {
    const lines = ["## Available Tools (MCP / CLI)"];
    if (resolved.mcp.length === 0 && resolved.cli.length === 0) {
      lines.push(resolved.registered ? "No tools are available at this policy tier." : "No tools are registered for this entity.");
      return lines;
    }
    for (const server of resolved.mcp) {
      lines.push(`### MCP Server: ${server.name} (Recommended)`);
      lines.push(`- **Endpoint / Package:** \`${server.endpointOrPackage}\` (\`${server.transport}\`)`);
      if (server.authHint)
        lines.push(`- **Auth:** ${server.authHint}`);
      lines.push("- **Relevant Tools:**");
      for (const tool of server.tools) {
        lines.push(`  - \`${tool.name}\` (${tool.mutating ? "mutating" : "read-only"}): ${tool.description}`);
      }
    }
    for (const tool of resolved.cli) {
      lines.push("### CLI Alternative");
      lines.push(`- **Binary:** \`${tool.binary}\``);
      if (tool.authHint)
        lines.push(`- **Auth:** ${tool.authHint}`);
      lines.push("- **Commands:**");
      for (const command of tool.commands) {
        lines.push(`  - \`${command.name}\` \u2014 ${command.description}`);
      }
    }
    return lines;
  }
  function guidelineLines(resolved) {
    var _a;
    return [
      "## Domain Guidelines & Guardrails",
      ...resolved.guidelines.length ? resolved.guidelines.map((line) => `- ${line}`) : ["- Stay on the subject entity."],
      `- Required policy tier: \`${(_a = resolved.tier) != null ? _a : "OBSERVE"}\``
    ];
  }
  function contextBlock(record) {
    const related = record.related.map((ref) => `${ref.role} ${ref.app}:${ref.kind}:${ref.id}`).join(", ");
    return [
      "## Context",
      `- **Entity:** \`${record.subject.app}:${record.subject.kind}:${record.subject.id}\` (${record.subjectLabel})`,
      `- **Related:** ${related || "none"}`,
      "- **Captured UI Context:**",
      "```json",
      JSON.stringify(record.contextSnapshot, null, 2),
      "```"
    ];
  }
  function demote(lines) {
    return lines.map((line) => line.startsWith("## ") ? `### ${line.slice(3)}` : line);
  }
  function credentialLines() {
    return [
      "## Credentials",
      "Call only the tools listed. Sign in the way the Auth line says. Read the secret from that session.",
      "Do not ask anyone to paste a secret into this file, and do not print a secret in the result.",
      "Name records by id. An email in the task is already [REDACTED] on purpose.",
      "If an Auth line is missing, or the only thing left of it is [REDACTED], stop. Report that the host must name how you are already signed in. Do not invent a credential."
    ];
  }
  function compileHandoffMarkdown(record, resolved) {
    const lines = [
      "---",
      `x12i_protocol: "1.0"`,
      `handoff_id: ${JSON.stringify(record.id)}`,
      `operation_id: ${JSON.stringify(record.operationId)}`,
      `plan_hash: ${JSON.stringify(record.contentHash)}`,
      `delegated_by: ${JSON.stringify(record.createdBy)}`,
      `delegated_by_kind: "human"`,
      `org_id: ${JSON.stringify(record.orgId)}`,
      `workspace_id: ${JSON.stringify(record.workspaceId)}`,
      `app_id: ${JSON.stringify(record.appId)}`,
      "subject:",
      `  app: ${JSON.stringify(record.subject.app)}`,
      `  kind: ${JSON.stringify(record.subject.kind)}`,
      `  id: ${JSON.stringify(record.subject.id)}`,
      `created_at: ${JSON.stringify(record.createdAt)}`,
      "---",
      "",
      `# Agent Task: ${record.subjectLabel}`,
      "",
      "## Objective",
      record.userInstruction,
      "",
      ...contextBlock(record),
      "",
      ...toolLines(resolved),
      "",
      ...guidelineLines(resolved),
      "",
      ...credentialLines(),
      "",
      "## Audit & Attribution (Mandatory)",
      `You are acting on behalf of human principal \`${record.createdBy}\`.`,
      "When invoking any MCP tool or CLI command for this task, pass the following correlation metadata so your actions are linked to this request in the audit log:",
      `- \`correlationId\`: \`${record.id}\``,
      `- \`operationId\`: \`${record.operationId}\``,
      `- \`planHash\`: \`${record.contentHash}\``,
      `- \`delegatedBy\`: \`${record.createdBy}\``,
      `- \`delegatedByKind\`: \`human\``,
      ""
    ];
    return lines.join("\n");
  }
  function compilePlanMarkdown(plan, resolvedSteps) {
    var _a;
    const names = /* @__PURE__ */ new Set();
    const seen = /* @__PURE__ */ new Set();
    const toolBlocks = [];
    for (const resolved of resolvedSteps) {
      for (const name of resolved.names)
        names.add(name);
      const block = toolLines(resolved).slice(1).join("\n");
      if (!block || seen.has(block))
        continue;
      seen.add(block);
      toolBlocks.push(block);
    }
    const steps = plan.items.flatMap((item, index) => {
      var _a2;
      const resolved = (_a2 = resolvedSteps[index]) != null ? _a2 : { mcp: [], cli: [], guidelines: [], toolCount: 0, registered: false, names: [] };
      return [
        `## Step ${index + 1}: ${item.subjectLabel}`,
        "",
        `- \`handoff_id\`: \`${item.id}\``,
        `- \`operation_id\`: \`${item.operationId}\``,
        "",
        "### Objective",
        item.userInstruction,
        "",
        ...demote(contextBlock(item)),
        "",
        ...demote(guidelineLines(resolved)),
        ""
      ];
    });
    const attribution = [
      "## Audit & Attribution",
      "",
      "| Step | handoff_id | operation_id |",
      "| --- | --- | --- |",
      ...plan.items.map((item, index) => `| ${index + 1} | \`${item.id}\` | \`${item.operationId}\` |`),
      "",
      `- Shared \`planHash\`: \`${(_a = plan.planHash) != null ? _a : ""}\``,
      `- Shared \`planId\` (\`workSessionId\`): \`${plan.id}\``,
      `- \`delegatedBy\`: \`${plan.createdBy}\``,
      `- \`delegatedByKind\`: \`human\``,
      ""
    ];
    const registered = resolvedSteps.some((resolved) => resolved.registered);
    const markdown = [
      "---",
      `x12i_protocol: "1.0"`,
      `plan_id: ${JSON.stringify(plan.id)}`,
      `plan_hash: ${JSON.stringify(plan.planHash)}`,
      `delegated_by: ${JSON.stringify(plan.createdBy)}`,
      `delegated_by_kind: "human"`,
      `step_count: ${plan.items.length}`,
      "---",
      "",
      `# Agent Plan: ${plan.title}`,
      "",
      "## Available Tools (MCP / CLI)",
      ...toolBlocks.length ? toolBlocks : [registered ? "No tools are available at this policy tier." : "No tools are registered for these steps."],
      "",
      ...steps,
      ...credentialLines(),
      "",
      ...attribution
    ].join("\n");
    return { markdown, toolCount: names.size };
  }

  // node_modules/@x12i/handoff-client/dist/task.js
  function assertHumanMinter(kind) {
    if (kind !== "human") {
      throw new HandoffClientError("HUMAN_DELEGATION_REQUIRED", "Only a human can mint an agent task.", 403);
    }
  }
  async function mintTask(input) {
    var _a, _b;
    assertHumanMinter(input.delegatedByKind);
    const patterns = (_a = input.context.redaction) != null ? _a : {};
    const instruction = redactFileString(input.userInstruction, patterns).trim();
    if (!instruction)
      throw new HandoffClientError("VALIDATION_FAILED", "Tell the agent what to do.");
    const subjectLabel = redactFileString(input.subjectLabel, patterns).trim() || "Task";
    const subject = {
      app: redactFileString(input.subject.app, patterns),
      kind: redactFileString(input.subject.kind, patterns),
      id: redactFileString(input.subject.id, patterns)
    };
    const related = ((_b = input.related) != null ? _b : []).slice(0, 20).map((ref) => ({
      role: redactFileString(ref.role, patterns),
      app: redactFileString(ref.app, patterns),
      kind: redactFileString(ref.kind, patterns),
      id: redactFileString(ref.id, patterns)
    }));
    const contextSnapshot = redactFileRecord(input.contextSnapshot, patterns);
    const resolved = resolveCapabilities(input.context.manifest, input.subject, input.context);
    const contentHash = await sha256Hex(JSON.stringify({
      instruction,
      contextSnapshot,
      subject,
      related,
      subjectLabel,
      guidelines: resolved.guidelines,
      tools: resolved.names
    }));
    const workspace = input.workspaceId == null || input.workspaceId === "" ? null : redactFileString(input.workspaceId, patterns);
    const record = {
      id: randomId("hnd"),
      operationId: randomId("op"),
      appId: redactFileString(input.appId, patterns),
      orgId: redactFileString(input.orgId, patterns),
      workspaceId: workspace,
      createdBy: redactFileString(input.delegatedBy, patterns),
      planId: input.planId,
      position: input.position,
      subject,
      subjectLabel,
      related,
      userInstruction: instruction,
      contextSnapshot,
      compiledMarkdown: "",
      contentHash,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    record.compiledMarkdown = compileHandoffMarkdown(record, resolved);
    return { record, resolved };
  }

  // node_modules/@x12i/handoff-client/dist/memory.js
  function createMemoryHandoffClient(options) {
    var _a;
    const maxPlanItems = (_a = options.maxPlanItems) != null ? _a : 50;
    const handoffs = /* @__PURE__ */ new Map();
    const plans = /* @__PURE__ */ new Map();
    const listeners = /* @__PURE__ */ new Set();
    const patterns = { redactValues: options.redactValues, redactFields: options.redactFields };
    function emit() {
      for (const listener of [...listeners])
        listener();
    }
    function clientContext() {
      return {
        manifest: options.manifest,
        policyTier: options.policyTier,
        allowTools: options.allowTools,
        allowCommands: options.allowCommands,
        guidelines: options.guidelines,
        redaction: patterns
      };
    }
    function redactTitle(title, fallback) {
      const trimmed = title == null ? void 0 : title.trim();
      if (!trimmed)
        return fallback;
      return redactFileString(trimmed, patterns);
    }
    async function buildHandoff(input, planId, position) {
      const { record } = await mintTask({
        appId: input.appId,
        workspaceId: input.workspaceId,
        orgId: options.orgId,
        delegatedBy: options.delegatedBy,
        delegatedByKind: options.delegatedByKind,
        subject: input.subject,
        subjectLabel: input.subjectLabel,
        related: input.related,
        userInstruction: input.userInstruction,
        contextSnapshot: input.contextSnapshot,
        planId,
        position,
        context: clientContext()
      });
      return record;
    }
    function viewPlan(plan) {
      const items = plan.itemIds.map((id, index) => {
        const handoff = handoffs.get(id);
        if (!handoff)
          throw new HandoffClientError("NOT_FOUND", "A plan item is missing.");
        return { ...handoff, planId: plan.id, position: index };
      });
      return {
        id: plan.id,
        orgId: plan.orgId,
        workspaceId: plan.workspaceId,
        createdBy: plan.createdBy,
        title: plan.title,
        status: plan.status,
        planHash: null,
        items,
        createdAt: plan.createdAt,
        updatedAt: plan.updatedAt
      };
    }
    async function withHash(plan) {
      const viewed = viewPlan(plan);
      const planHash = viewed.items.length ? await sha256Hex(viewed.items.map((item) => item.contentHash).join("\n")) : null;
      return { ...viewed, planHash };
    }
    function requirePlan(planId) {
      const plan = plans.get(planId);
      if (!plan)
        throw new HandoffClientError("NOT_FOUND", "Plan not found.");
      return plan;
    }
    function exportMarkdown(target, id, label, markdown, planHash) {
      return {
        exportId: randomId("exp"),
        filename: downloadName(target === "plan" ? "plan" : "task", label, id),
        markdown,
        planHash
      };
    }
    return {
      subscribe(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      handoffs: {
        async create(input) {
          const handoff = await buildHandoff(input, null, null);
          handoffs.set(handoff.id, handoff);
          emit();
          return { handoff };
        },
        async get(handoffId) {
          const handoff = handoffs.get(handoffId);
          if (!handoff)
            throw new HandoffClientError("NOT_FOUND", "Handoff not found.");
          return { handoff };
        },
        async list() {
          return { items: [...handoffs.values()].sort((a, b) => a.createdAt < b.createdAt ? 1 : -1) };
        },
        async export(handoffId, _input) {
          assertHumanMinter(options.delegatedByKind);
          const handoff = handoffs.get(handoffId);
          if (!handoff)
            throw new HandoffClientError("NOT_FOUND", "Handoff not found.");
          return exportMarkdown("handoff", handoff.id, handoff.subjectLabel, handoff.compiledMarkdown, handoff.contentHash);
        }
      },
      plans: {
        async list(query) {
          const items = await Promise.all([...plans.values()].filter((plan) => !(query == null ? void 0 : query.status) || plan.status === query.status).sort((a, b) => a.updatedAt < b.updatedAt ? 1 : -1).map((plan) => withHash(plan)));
          return { items };
        },
        async create(input) {
          const now = (/* @__PURE__ */ new Date()).toISOString();
          const plan = {
            id: randomId("pln"),
            orgId: redactFileString(options.orgId, patterns),
            workspaceId: input.workspaceId == null || input.workspaceId === "" ? null : redactFileString(input.workspaceId, patterns),
            createdBy: redactFileString(options.delegatedBy, patterns),
            title: redactTitle(input.title, "Agent plan"),
            status: "draft",
            itemIds: [],
            createdAt: now,
            updatedAt: now
          };
          plans.set(plan.id, plan);
          emit();
          return { plan: await withHash(plan) };
        },
        async get(planId) {
          return { plan: await withHash(requirePlan(planId)) };
        },
        async update(planId, patch) {
          const plan = requirePlan(planId);
          if (patch.title !== void 0)
            plan.title = redactTitle(patch.title, plan.title);
          if (patch.status)
            plan.status = patch.status;
          if (patch.itemOrder) {
            const same = patch.itemOrder.length === plan.itemIds.length && patch.itemOrder.every((id) => plan.itemIds.includes(id));
            if (!same)
              throw new HandoffClientError("VALIDATION_FAILED", "itemOrder must list the current plan items.");
            plan.itemIds = [...patch.itemOrder];
            patch.itemOrder.forEach((id, index) => {
              const handoff = handoffs.get(id);
              if (handoff)
                handoff.position = index;
            });
          }
          plan.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
          emit();
          return { plan: await withHash(plan) };
        },
        async addItem(planId, input) {
          const plan = requirePlan(planId);
          if (plan.status !== "draft")
            throw new HandoffClientError("VALIDATION_FAILED", "Only a draft plan can take new items.");
          if (plan.itemIds.length >= maxPlanItems)
            throw new HandoffClientError("VALIDATION_FAILED", "This plan is full.");
          const handoff = await buildHandoff(input, plan.id, plan.itemIds.length);
          handoffs.set(handoff.id, handoff);
          plan.itemIds.push(handoff.id);
          plan.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
          emit();
          return { plan: await withHash(plan), handoff };
        },
        async removeItem(planId, handoffId) {
          const plan = requirePlan(planId);
          if (plan.status !== "draft")
            throw new HandoffClientError("VALIDATION_FAILED", "Only a draft plan can drop items.");
          plan.itemIds = plan.itemIds.filter((id) => id !== handoffId);
          const handoff = handoffs.get(handoffId);
          if (handoff) {
            handoff.planId = null;
            handoff.position = null;
          }
          plan.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
          emit();
          return { plan: await withHash(plan) };
        },
        async export(planId, _input) {
          var _a2;
          assertHumanMinter(options.delegatedByKind);
          const plan = requirePlan(planId);
          if (plan.itemIds.length === 0)
            throw new HandoffClientError("VALIDATION_FAILED", "Add a step before exporting the plan.");
          const viewed = await withHash(plan);
          const context = clientContext();
          const compiled = compilePlanMarkdown(viewed, viewed.items.map((item) => resolveCapabilities(options.manifest, item.subject, context)));
          plan.status = "exported";
          plan.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
          emit();
          return exportMarkdown("plan", viewed.id, viewed.title, compiled.markdown, (_a2 = viewed.planHash) != null ? _a2 : "");
        }
      }
    };
  }

  // node_modules/@x12i/handoff-ui/dist/core/index.js
  var emptyState = () => ({
    phase: "closed",
    draft: null,
    result: null,
    plan: null,
    busy: false,
    error: null,
    notice: null
  });
  function mergeHandoffContext(layers, leaf = {}) {
    var _a;
    const contextSnapshot = {};
    const related = [];
    for (const layer of [...layers, leaf]) {
      Object.assign(contextSnapshot, (_a = layer.scopeContext) != null ? _a : {});
      if (layer.related)
        related.push(...layer.related);
    }
    return { contextSnapshot, related: related.slice(0, 20) };
  }
  function browserHandoffPorts() {
    return {
      clipboard: {
        async write(text) {
          var _a;
          const clipboard = (_a = globalThis.navigator) == null ? void 0 : _a.clipboard;
          if (!clipboard)
            throw new Error("Clipboard is not available. Pass a clipboard port from the host.");
          try {
            await clipboard.writeText(text);
          } catch (e) {
            throw new Error("Clipboard is not available. Focus the page, or pass a clipboard port from the host.");
          }
        }
      },
      download(file) {
        const documentRef = globalThis.document;
        if (!documentRef)
          throw new Error("Download is not available.");
        const url = URL.createObjectURL(new Blob([file.markdown], { type: "text/markdown;charset=utf-8" }));
        const anchor = documentRef.createElement("a");
        anchor.href = url;
        anchor.download = file.filename;
        anchor.click();
        URL.revokeObjectURL(url);
      }
    };
  }
  function createHandoffSession(options) {
    let state = emptyState();
    const listeners = /* @__PURE__ */ new Set();
    const ports = options.ports;
    function emit() {
      for (const listener of [...listeners])
        listener();
    }
    function patch(partial) {
      state = { ...state, ...partial };
      emit();
    }
    function requireDraft() {
      if (!state.draft)
        throw new Error("Open a handoff before writing instructions.");
      if (!state.draft.instruction.trim())
        throw new Error("Tell the agent what to do.");
      return state.draft;
    }
    function toInput(draft) {
      return {
        appId: options.appId,
        workspaceId: options.workspaceId,
        subject: draft.subject,
        subjectLabel: draft.label,
        related: draft.related,
        userInstruction: draft.instruction,
        contextSnapshot: draft.contextSnapshot
      };
    }
    async function deliver(method, exported) {
      if (!ports)
        return exported;
      if (method === "clipboard")
        await ports.clipboard.write(exported.markdown);
      else
        ports.download({ filename: exported.filename, markdown: exported.markdown });
      return exported;
    }
    async function ensureDraftPlan() {
      var _a;
      if (((_a = state.plan) == null ? void 0 : _a.status) === "draft")
        return state.plan;
      const existing = await options.client.plans.list({ status: "draft" });
      if (existing.items[0])
        return existing.items[0];
      const created = await options.client.plans.create({ title: "Agent plan", workspaceId: options.workspaceId });
      return created.plan;
    }
    return {
      getState: () => state,
      subscribe(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      async reloadPlan() {
        const listed2 = await options.client.plans.list({ status: "draft" });
        const draft = listed2.items[0];
        if (draft) {
          patch({ plan: draft.items ? draft : (await options.client.plans.get(draft.id)).plan });
          return;
        }
        if (state.plan && state.plan.status !== "draft")
          return;
        patch({ plan: null });
      },
      async open(input) {
        var _a, _b;
        const resolved = input.resolveContext ? await input.resolveContext() : {};
        const merged = mergeHandoffContext((_a = input.layers) != null ? _a : [], {
          scopeContext: { ...(_b = input.contextSnapshot) != null ? _b : {}, ...resolved },
          related: input.related
        });
        patch({
          phase: "editing",
          result: null,
          error: null,
          notice: null,
          draft: {
            subject: input.subject,
            label: input.label,
            related: merged.related,
            contextSnapshot: merged.contextSnapshot,
            instruction: ""
          }
        });
      },
      close() {
        patch({ phase: "closed", draft: null, result: null, error: null });
      },
      setInstruction(value) {
        if (!state.draft)
          return;
        patch({ draft: { ...state.draft, instruction: value } });
      },
      async createInstructions() {
        patch({ busy: true, error: null });
        try {
          const created = await options.client.handoffs.create(toInput(requireDraft()));
          patch({ phase: "result", result: created.handoff, busy: false, notice: null });
          return created.handoff;
        } catch (error) {
          patch({ busy: false, error: error instanceof Error ? error.message : "Could not create the handoff." });
          throw error;
        }
      },
      async addToPlan() {
        patch({ busy: true, error: null });
        try {
          const draft = requireDraft();
          const plan = await ensureDraftPlan();
          const added = await options.client.plans.addItem(plan.id, toInput(draft));
          patch({
            phase: "closed",
            draft: null,
            result: null,
            plan: added.plan,
            busy: false,
            notice: "Added to the plan",
            error: null
          });
          return added.plan;
        } catch (error) {
          patch({ busy: false, error: error instanceof Error ? error.message : "Could not add the plan item." });
          throw error;
        }
      },
      async exportResult(method) {
        if (!state.result)
          throw new Error("Create instructions before exporting.");
        try {
          const exported = await deliver(method, await options.client.handoffs.export(state.result.id, { method }));
          patch({ notice: method === "clipboard" ? "Copied to clipboard" : `Downloaded ${exported.filename}`, error: null });
          return exported;
        } catch (error) {
          patch({ error: error instanceof Error ? error.message : "Could not export." });
          throw error;
        }
      },
      async exportPlan(method) {
        if (!state.plan)
          throw new Error("There is no plan to export.");
        try {
          const exported = await deliver(method, await options.client.plans.export(state.plan.id, { method }));
          const refreshed = await options.client.plans.get(state.plan.id);
          patch({ plan: refreshed.plan, notice: method === "clipboard" ? "Copied the plan" : `Downloaded ${exported.filename}`, error: null });
          return exported;
        } catch (error) {
          patch({ error: error instanceof Error ? error.message : "Could not export the plan." });
          throw error;
        }
      },
      async updatePlan(planPatch) {
        if (!state.plan)
          throw new Error("There is no plan to update.");
        const updated = await options.client.plans.update(state.plan.id, planPatch);
        patch({ plan: updated.plan });
        return updated.plan;
      },
      async removeItem(handoffId) {
        if (!state.plan)
          return;
        const updated = await options.client.plans.removeItem(state.plan.id, handoffId);
        patch({ plan: updated.plan });
      },
      async moveItem(handoffId, direction) {
        if (!state.plan)
          return;
        const order = state.plan.items.map((item) => item.id);
        const index = order.indexOf(handoffId);
        const next = index + direction;
        if (index < 0 || next < 0 || next >= order.length)
          return;
        const swapped = [...order];
        const moved = swapped[index];
        const target = swapped[next];
        if (!moved || !target)
          return;
        swapped[index] = target;
        swapped[next] = moved;
        const updated = await options.client.plans.update(state.plan.id, { itemOrder: swapped });
        patch({ plan: updated.plan });
      },
      async startNewPlan() {
        var _a;
        if (((_a = state.plan) == null ? void 0 : _a.status) === "draft")
          await options.client.plans.update(state.plan.id, { status: "archived" });
        const created = await options.client.plans.create({ title: "Agent plan", workspaceId: options.workspaceId });
        patch({ plan: created.plan, notice: "Started a new plan", error: null });
        return created.plan;
      }
    };
  }

  // site/handoff-src.js
  var import_handoff_manifest = __toESM(require_handoff_manifest());
  var LABELS = {
    context: (label) => `In context of: ${label}`,
    question: (label) => `What do you want your agent to do with ${label}?`,
    create: "Create Instructions",
    addToPlan: "Add to Plan",
    copy: "Copy to Clipboard",
    download: "Download .md",
    planBadge: (count) => `Agent Plan (${count})`,
    newPlan: "New plan",
    emptyPlan: "Add a task from this screen. It stays here while you work.",
    close: "Close"
  };
  function escapeHtml(value) {
    return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  }
  function pageSteps() {
    return [...document.querySelectorAll("main section")].map((section) => {
      var _a;
      const heading = (_a = section.querySelector("h2")) == null ? void 0 : _a.innerText.trim();
      if (!heading) return null;
      const commands = [...section.querySelectorAll("pre")].map((block) => block.innerText.trim()).filter(Boolean);
      const notes = [...section.querySelectorAll("p, li")].map((node) => node.innerText.trim()).filter(Boolean);
      return { heading, commands, notes };
    }).filter(Boolean);
  }
  function guideContext(button) {
    var _a;
    return {
      role: button.dataset.handoffRole || "",
      useCase: button.dataset.handoffUsecase || "",
      record: button.dataset.handoffLabel || document.title,
      purpose: ((_a = document.querySelector(".purpose")) == null ? void 0 : _a.innerText.trim()) || "",
      steps: pageSteps()
    };
  }
  function shareContext() {
    var _a, _b, _c, _d, _e, _f;
    const state = window.HOSTPAIR_SHARE_STATE || {};
    const paths = [...document.querySelectorAll("#path-list input")].map((input) => input.value.trim()).filter(Boolean);
    let clientConfig = state.clientConfig || null;
    const jsonText = (_a = document.getElementById("client-json")) == null ? void 0 : _a.textContent.trim();
    if (jsonText) {
      try {
        clientConfig = JSON.parse(jsonText);
      } catch (e) {
        clientConfig = jsonText;
      }
    }
    return {
      role: "host",
      sshUser: ((_b = document.getElementById("ssh-user")) == null ? void 0 : _b.value.trim()) || state.sshUser || "",
      connectHost: ((_c = document.getElementById("connect-host")) == null ? void 0 : _c.value.trim()) || state.connectHost || "",
      agent: ((_d = document.getElementById("agent")) == null ? void 0 : _d.value) || state.agent || "ssh",
      remotePaths: paths.length ? paths : state.remotePaths || [],
      clientFile: state.clientFile || "hostpair-client.json",
      clientGuide: ((_e = document.getElementById("client-guide")) == null ? void 0 : _e.textContent.trim()) || state.clientGuide || "",
      connectCommand: ((_f = document.getElementById("client-command")) == null ? void 0 : _f.textContent.trim()) || "hostpair connect --config hostpair-client.json",
      clientConfig
    };
  }
  function relatedFor(button) {
    const kind = button.dataset.handoffRelatedKind;
    const id = button.dataset.handoffRelatedId;
    if (!kind || !id) return [];
    return [{
      role: button.dataset.handoffRelatedRole || "related",
      app: "hostpair",
      kind,
      id
    }];
  }
  function recordContext(button) {
    var _a;
    const kind = button.dataset.handoffKind || "host-setup";
    if (kind === "share") {
      const agent = ((_a = document.getElementById("agent")) == null ? void 0 : _a.value) || "ssh";
      const relatedId = agent === "chatgpt" ? "client-chatgpt" : agent === "claude" ? "client-claude" : "client-ssh";
      return mergeHandoffContext(
        [{ scopeContext: { view: "host-share" } }],
        {
          scopeContext: shareContext(),
          related: [{ role: "client-guide", app: "hostpair", kind: "client-connect", id: relatedId }]
        }
      );
    }
    return mergeHandoffContext(
      [{ scopeContext: { view: button.dataset.handoffId || "guide" }, related: relatedFor(button) }],
      { scopeContext: guideContext(button) }
    );
  }
  function createPageSession(kind, useCase) {
    const client = createMemoryHandoffClient({
      manifest: import_handoff_manifest.hostpairManifest,
      delegatedBy: "hostpair-page",
      delegatedByKind: "human",
      orgId: "hostpair",
      policyTier: "OPERATE",
      allowCommands: (0, import_handoff_manifest.commandsForKind)(kind, useCase)
    });
    return createHandoffSession({
      client,
      appId: "hostpair",
      workspaceId: "hostpair-guides",
      ports: browserHandoffPorts()
    });
  }
  function ensureUi() {
    let backdrop = document.querySelector("[data-handoff-backdrop]");
    let dialog = document.querySelector("[data-handoff-dialog]");
    let planBadge = document.querySelector("[data-handoff-plan-badge]");
    let planDrawer = document.querySelector("[data-handoff-plan]");
    if (backdrop && dialog && planBadge && planDrawer) {
      return { backdrop, dialog, planBadge, planDrawer };
    }
    backdrop = document.createElement("button");
    backdrop.type = "button";
    backdrop.className = "handoff-backdrop";
    backdrop.dataset.handoffBackdrop = "true";
    backdrop.hidden = true;
    backdrop.setAttribute("aria-label", LABELS.close);
    dialog = document.createElement("section");
    dialog.className = "handoff-dialog";
    dialog.dataset.handoffDialog = "true";
    dialog.hidden = true;
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    planBadge = document.createElement("button");
    planBadge.type = "button";
    planBadge.className = "handoff-plan-badge";
    planBadge.dataset.handoffPlanBadge = "true";
    planBadge.hidden = true;
    planDrawer = document.createElement("aside");
    planDrawer.className = "handoff-plan";
    planDrawer.dataset.handoffPlan = "true";
    planDrawer.hidden = true;
    document.body.append(backdrop, dialog, planBadge, planDrawer);
    return { backdrop, dialog, planBadge, planDrawer };
  }
  function mount() {
    const buttons = [...document.querySelectorAll("[data-handoff]")];
    if (!buttons.length) return;
    const kind = buttons[0].dataset.handoffKind || "host-setup";
    const session = createPageSession(kind, buttons[0].dataset.handoffUsecase || "");
    const ui = ensureUi();
    let planOpen = false;
    let activeButton = buttons[0];
    function closeDialog() {
      session.close();
    }
    function renderPlan2(state) {
      var _a, _b, _c, _d;
      const count = (_b = (_a = state.plan) == null ? void 0 : _a.items.length) != null ? _b : 0;
      ui.planBadge.hidden = count === 0 && !planOpen;
      ui.planBadge.textContent = LABELS.planBadge(count);
      ui.planDrawer.hidden = !planOpen;
      if (!planOpen) return;
      const items = (_d = (_c = state.plan) == null ? void 0 : _c.items) != null ? _d : [];
      ui.planDrawer.innerHTML = `
      <div class="handoff-plan-head">
        <h2>${escapeHtml(LABELS.planBadge(count))}</h2>
        <button type="button" class="btn btn-ghost" data-handoff-plan-close>${LABELS.close}</button>
      </div>
      ${items.length ? items.map((item, index) => `
        <article class="handoff-plan-item">
          <strong>${escapeHtml(item.subjectLabel)}</strong>
          <p>${escapeHtml(item.userInstruction)}</p>
          <div class="handoff-actions">
            <button type="button" class="btn btn-ghost" data-handoff-plan-up="${index}" ${index === 0 ? "disabled" : ""}>Up</button>
            <button type="button" class="btn btn-ghost" data-handoff-plan-down="${index}" ${index === items.length - 1 ? "disabled" : ""}>Down</button>
            <button type="button" class="btn btn-ghost" data-handoff-plan-remove="${escapeHtml(item.id)}">Remove</button>
          </div>
        </article>
      `).join("") : `<p class="note">${escapeHtml(LABELS.emptyPlan)}</p>`}
      <div class="handoff-actions">
        <button type="button" class="btn btn-accent" data-handoff-plan-copy ${count ? "" : "disabled"}>${LABELS.copy}</button>
        <button type="button" class="btn btn-ghost" data-handoff-plan-download ${count ? "" : "disabled"}>${LABELS.download}</button>
        <button type="button" class="btn btn-ghost" data-handoff-plan-new>${LABELS.newPlan}</button>
      </div>
    `;
    }
    function renderDialog(state) {
      const open = state.phase !== "closed" && state.draft;
      ui.backdrop.hidden = !open;
      ui.dialog.hidden = !open;
      if (!open) {
        ui.dialog.dataset.phase = "closed";
        return;
      }
      const editingField = ui.dialog.querySelector("[data-handoff-instruction]");
      if (!state.result && editingField && ui.dialog.dataset.phase === "editing") {
        const createBtn = ui.dialog.querySelector("[data-handoff-create]");
        const planBtn = ui.dialog.querySelector("[data-handoff-plan-add]");
        const ready = Boolean(state.draft.instruction.trim()) && !state.busy;
        if (createBtn) createBtn.disabled = !ready;
        if (planBtn) planBtn.disabled = !ready;
        return;
      }
      const label = state.draft.label;
      const context = {
        subject: state.draft.subject,
        related: state.draft.related,
        ...state.draft.contextSnapshot
      };
      ui.dialog.dataset.phase = state.result ? "result" : "editing";
      if (state.result) {
        ui.dialog.innerHTML = `
        <p class="eyebrow">Delegate to agent</p>
        <p class="handoff-badge">${escapeHtml(LABELS.context(label))}</p>
        <h2>${escapeHtml(label)}</h2>
        <pre data-handoff-preview>${escapeHtml(state.result.compiledMarkdown)}</pre>
        <div class="handoff-actions">
          <button type="button" class="btn btn-accent" data-handoff-copy>${LABELS.copy}</button>
          <button type="button" class="btn btn-ghost" data-handoff-download>${LABELS.download}</button>
          <button type="button" class="btn btn-ghost" data-handoff-close>${LABELS.close}</button>
        </div>
        ${state.error ? `<p class="note" role="alert">${escapeHtml(state.error)}</p>` : ""}
        ${state.notice ? `<p class="note">${escapeHtml(state.notice)}</p>` : ""}
      `;
        return;
      }
      ui.dialog.innerHTML = `
      <p class="eyebrow">Delegate to agent</p>
      <p class="handoff-badge">${escapeHtml(LABELS.context(label))}</p>
      <details class="handoff-context">
        <summary>Context</summary>
        <pre>${escapeHtml(JSON.stringify(context, null, 2))}</pre>
      </details>
      <h2>${escapeHtml(LABELS.question(label))}</h2>
      <textarea data-handoff-instruction rows="5">${escapeHtml(state.draft.instruction)}</textarea>
      <div class="handoff-actions">
        <button type="button" class="btn btn-accent" data-handoff-create ${state.busy || !state.draft.instruction.trim() ? "disabled" : ""}>${LABELS.create}</button>
        <button type="button" class="btn btn-ghost" data-handoff-plan-add ${state.busy || !state.draft.instruction.trim() ? "disabled" : ""}>${LABELS.addToPlan}</button>
        <button type="button" class="btn btn-ghost" data-handoff-close>${LABELS.close}</button>
      </div>
      ${state.error ? `<p class="note" role="alert">${escapeHtml(state.error)}</p>` : ""}
    `;
      const instruction = ui.dialog.querySelector("[data-handoff-instruction]");
      instruction == null ? void 0 : instruction.focus();
      if (instruction) instruction.selectionStart = instruction.value.length;
    }
    function render() {
      const state = session.getState();
      renderDialog(state);
      renderPlan2(state);
    }
    session.subscribe(render);
    ui.backdrop.addEventListener("click", closeDialog);
    ui.planBadge.addEventListener("click", () => {
      planOpen = !planOpen;
      render();
    });
    ui.dialog.addEventListener("input", (event) => {
      if (event.target.matches("[data-handoff-instruction]")) {
        session.setInstruction(event.target.value);
        const createBtn = ui.dialog.querySelector("[data-handoff-create]");
        const planBtn = ui.dialog.querySelector("[data-handoff-plan-add]");
        const ready = Boolean(event.target.value.trim());
        if (createBtn) createBtn.disabled = !ready;
        if (planBtn) planBtn.disabled = !ready;
      }
    });
    ui.dialog.addEventListener("click", async (event) => {
      const target = event.target.closest("button");
      if (!target) return;
      try {
        if (target.matches("[data-handoff-close]")) closeDialog();
        if (target.matches("[data-handoff-create]")) await session.createInstructions();
        if (target.matches("[data-handoff-plan-add]")) {
          await session.addToPlan();
          planOpen = true;
        }
        if (target.matches("[data-handoff-copy]")) await session.exportResult("clipboard");
        if (target.matches("[data-handoff-download]")) await session.exportResult("markdown_file");
      } catch (e) {
        render();
      }
    });
    ui.planDrawer.addEventListener("click", async (event) => {
      const target = event.target.closest("button");
      if (!target) return;
      try {
        if (target.matches("[data-handoff-plan-close]")) planOpen = false;
        if (target.dataset.handoffPlanRemove) await session.removeItem(target.dataset.handoffPlanRemove);
        if (target.dataset.handoffPlanUp) {
          const item = session.getState().plan.items[Number(target.dataset.handoffPlanUp)];
          if (item) await session.moveItem(item.id, -1);
        }
        if (target.dataset.handoffPlanDown) {
          const item = session.getState().plan.items[Number(target.dataset.handoffPlanDown)];
          if (item) await session.moveItem(item.id, 1);
        }
        if (target.matches("[data-handoff-plan-copy]")) await session.exportPlan("clipboard");
        if (target.matches("[data-handoff-plan-download]")) await session.exportPlan("markdown_file");
        if (target.matches("[data-handoff-plan-new]")) await session.startNewPlan();
      } catch (e) {
      }
      render();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (planOpen) {
          planOpen = false;
          render();
          return;
        }
        if (session.getState().phase !== "closed") closeDialog();
      }
    });
    buttons.forEach((button) => {
      button.addEventListener("click", async () => {
        activeButton = button;
        const merged = recordContext(button);
        await session.open({
          subject: {
            app: "hostpair",
            kind: button.dataset.handoffKind || "host-setup",
            id: button.dataset.handoffId || "record"
          },
          label: button.dataset.handoffLabel || document.title,
          related: merged.related,
          contextSnapshot: merged.contextSnapshot,
          resolveContext: () => recordContext(activeButton).contextSnapshot
        });
      });
    });
    session.reloadPlan().catch(() => {
    });
    render();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
  window.HostPairHandoff = { mount };
})();
