const crypto = require('crypto');
const { getPool } = require('../config/db');

const MODEL_REGISTRY = new Map();

function genId() {
  return crypto.randomBytes(12).toString('hex');
}

function getByPath(obj, dotPath) {
  if (!obj || !dotPath) return undefined;
  const parts = String(dotPath).split('.');
  let cur = obj;
  for (const part of parts) {
    if (cur == null) return undefined;
    cur = cur[part];
  }
  return cur;
}

function setByPath(obj, dotPath, value) {
  const parts = String(dotPath).split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    if (cur[key] == null || typeof cur[key] !== 'object') {
      cur[key] = {};
    }
    cur = cur[key];
  }
  cur[parts[parts.length - 1]] = value;
}

function deleteByPath(obj, dotPath) {
  const parts = String(dotPath).split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (cur[parts[i]] == null || typeof cur[parts[i]] !== 'object') return;
    cur = cur[parts[i]];
  }
  delete cur[parts[parts.length - 1]];
}

function normalizeVal(v) {
  if (v instanceof Date) return v.getTime();
  if (v && typeof v === 'object' && v._id && Object.keys(v).length <= 2) return String(v._id);
  return v;
}

function valuesEqual(a, b) {
  if (a === b) return true;
  if (a == null || b == null) return a === b;
  const na = normalizeVal(a);
  const nb = normalizeVal(b);
  if (na === nb) return true;
  if (typeof na === 'string' && typeof nb === 'string') return na === nb;
  if (Array.isArray(a)) {
    return a.some((item) => valuesEqual(item, b));
  }
  return String(na) === String(nb);
}

function matchesCondition(docVal, cond) {
  if (cond !== null && typeof cond === 'object' && !Array.isArray(cond) && !(cond instanceof Date) && !(cond instanceof RegExp)) {
    const keys = Object.keys(cond);
    const hasOperator = keys.some((k) => k.startsWith('$'));
    if (hasOperator) {
      for (const op of keys) {
        const target = cond[op];
        if (op === '$in') {
          const list = Array.isArray(target) ? target : [];
          if (Array.isArray(docVal)) {
            if (!docVal.some((v) => list.some((t) => valuesEqual(v, t)))) return false;
          } else {
            if (!list.some((t) => valuesEqual(docVal, t))) return false;
          }
        } else if (op === '$nin') {
          const list = Array.isArray(target) ? target : [];
          if (Array.isArray(docVal)) {
            if (docVal.some((v) => list.some((t) => valuesEqual(v, t)))) return false;
          } else {
            if (list.some((t) => valuesEqual(docVal, t))) return false;
          }
        } else if (op === '$ne') {
          if (valuesEqual(docVal, target)) return false;
        } else if (op === '$gt') {
          if (docVal == null || !(normalizeVal(docVal) > normalizeVal(target))) return false;
        } else if (op === '$gte') {
          if (docVal == null || !(normalizeVal(docVal) >= normalizeVal(target))) return false;
        } else if (op === '$lt') {
          if (docVal == null || !(normalizeVal(docVal) < normalizeVal(target))) return false;
        } else if (op === '$lte') {
          if (docVal == null || !(normalizeVal(docVal) <= normalizeVal(target))) return false;
        } else if (op === '$exists') {
          const exists = docVal !== undefined;
          if (Boolean(target) !== exists) return false;
        } else if (op === '$regex') {
          const re = target instanceof RegExp ? target : new RegExp(target, cond.$options || 'i');
          if (!re.test(String(docVal || ''))) return false;
        }
      }
      return true;
    }
  }

  if (cond instanceof RegExp) {
    return cond.test(String(docVal || ''));
  }

  return valuesEqual(docVal, cond);
}

function matchesFilter(doc, filter) {
  if (!filter || Object.keys(filter).length === 0) return true;
  for (const [key, val] of Object.entries(filter)) {
    if (key === '$or') {
      const clauses = Array.isArray(val) ? val : [];
      if (!clauses.some((clause) => matchesFilter(doc, clause))) return false;
    } else if (key === '$and') {
      const clauses = Array.isArray(val) ? val : [];
      if (!clauses.every((clause) => matchesFilter(doc, clause))) return false;
    } else {
      const docVal = getByPath(doc, key);
      if (!matchesCondition(docVal, val)) return false;
    }
  }
  return true;
}

function applyProjection(obj, selectSpec) {
  if (!selectSpec || !obj) return obj;
  const tokens = String(selectSpec).trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return obj;

  const isExclusion = tokens.every((t) => t.startsWith('-'));
  if (isExclusion) {
    const excluded = new Set(tokens.map((t) => t.slice(1)));
    const copy = { ...obj };
    for (const key of excluded) {
      deleteByPath(copy, key);
    }
    return copy;
  }

  const included = new Set(tokens.filter((t) => !t.startsWith('-')));
  const copy = { _id: obj._id };
  for (const key of included) {
    const v = getByPath(obj, key);
    if (v !== undefined) setByPath(copy, key, v);
  }
  return copy;
}

function applyUpdateDoc(target, update = {}, isInsert = false) {
  const ops = ['$set', '$setOnInsert', '$unset', '$inc', '$push', '$pull'];
  const hasOps = Object.keys(update).some((k) => ops.includes(k));

  if (!hasOps) {
    for (const [k, v] of Object.entries(update)) {
      if (k !== '_id') setByPath(target, k, v);
    }
    return target;
  }

  if (update.$set) {
    for (const [k, v] of Object.entries(update.$set)) {
      setByPath(target, k, v);
    }
  }
  if (isInsert && update.$setOnInsert) {
    for (const [k, v] of Object.entries(update.$setOnInsert)) {
      setByPath(target, k, v);
    }
  }
  if (update.$unset) {
    for (const k of Object.keys(update.$unset)) {
      deleteByPath(target, k);
    }
  }
  if (update.$inc) {
    for (const [k, v] of Object.entries(update.$inc)) {
      const cur = Number(getByPath(target, k) || 0);
      setByPath(target, k, cur + Number(v));
    }
  }
  if (update.$push) {
    for (const [k, v] of Object.entries(update.$push)) {
      const arr = Array.isArray(getByPath(target, k)) ? [...getByPath(target, k)] : [];
      if (v && typeof v === 'object' && Array.isArray(v.$each)) {
        arr.push(...v.$each);
      } else {
        arr.push(v);
      }
      setByPath(target, k, arr);
    }
  }
  if (update.$pull) {
    for (const [k, v] of Object.entries(update.$pull)) {
      const arr = Array.isArray(getByPath(target, k)) ? getByPath(target, k) : [];
      setByPath(target, k, arr.filter((item) => !valuesEqual(item, v)));
    }
  }

  return target;
}

function sortDocs(docs, sortSpec) {
  if (!sortSpec || typeof sortSpec !== 'object') return docs;
  const entries = Object.entries(sortSpec);
  if (entries.length === 0) return docs;

  return [...docs].sort((a, b) => {
    for (const [field, dir] of entries) {
      const av = normalizeVal(getByPath(a, field));
      const bv = normalizeVal(getByPath(b, field));
      if (av === bv) continue;
      if (av == null) return dir >= 0 ? -1 : 1;
      if (bv == null) return dir >= 0 ? 1 : -1;
      if (av < bv) return dir >= 0 ? -1 : 1;
      if (av > bv) return dir >= 0 ? 1 : -1;
    }
    return 0;
  });
}

function createModel(tableName, options = {}) {
  const {
    modelName = tableName,
    defaults = () => ({}),
    methods = {},
    preSave = null,
    refs = {},
    subdocIdPaths = [],
    extractColumns = () => ({})
  } = options;

  function ensureSubdocIds(obj) {
    if (subdocIdPaths.includes('questions') && Array.isArray(obj.questions)) {
      obj.questions = obj.questions.map((q) => (q._id ? q : { _id: genId(), ...q }));
    }
    if (subdocIdPaths.includes('phases.items') && Array.isArray(obj.phases)) {
      obj.phases = obj.phases.map((phase) => ({
        ...phase,
        items: Array.isArray(phase.items)
          ? phase.items.map((item) => (item._id ? item : { _id: genId(), ...item }))
          : []
      }));
    }
  }

  class MySQLDocument {
    constructor(rawData = {}, isNew = true) {
      const def = typeof defaults === 'function' ? defaults() : { ...defaults };
      const merged = {
        ...def,
        ...rawData
      };
      if (!merged._id) merged._id = merged.id || genId();
      merged._id = String(merged._id);
      if (!merged.createdAt) merged.createdAt = new Date().toISOString();
      if (!merged.updatedAt) merged.updatedAt = merged.createdAt;
      ensureSubdocIds(merged);

      Object.assign(this, merged);

      Object.defineProperty(this, '_isNew', {
        value: isNew,
        writable: true,
        enumerable: false
      });
      Object.defineProperty(this, '_snapshot', {
        value: isNew ? {} : JSON.parse(JSON.stringify(merged)),
        writable: true,
        enumerable: false
      });
    }

    get id() {
      return String(this._id);
    }

    isModified(field) {
      if (this._isNew) return true;
      return JSON.stringify(getByPath(this, field)) !== JSON.stringify(getByPath(this._snapshot, field));
    }

    toObject() {
      const plain = {};
      for (const [k, v] of Object.entries(this)) {
        if (typeof v !== 'function') plain[k] = v;
      }
      plain._id = String(this._id);
      return plain;
    }

    toJSON() {
      return this.toObject();
    }

    async save() {
      if (preSave) {
        await preSave(this);
      }

      const now = new Date();
      if (!this.createdAt) this.createdAt = now.toISOString();
      this.updatedAt = now.toISOString();

      const plain = this.toObject();
      ensureSubdocIds(plain);
      Object.assign(this, plain);

      const pool = getPool();
      const extra = extractColumns(plain) || {};
      const colNames = ['id', ...Object.keys(extra), 'data', 'createdAt', 'updatedAt'];
      const placeholders = colNames.map(() => '?').join(', ');
      const updateClause = colNames
        .filter((c) => c !== 'id' && c !== 'createdAt')
        .map((c) => `\`${c}\` = VALUES(\`${c}\`)`)
        .join(', ');

      const createdAtDate = plain.createdAt ? new Date(plain.createdAt) : now;
      const updatedAtDate = now;
      const values = [
        String(plain._id),
        ...Object.values(extra),
        JSON.stringify(plain),
        isNaN(createdAtDate.getTime()) ? now : createdAtDate,
        updatedAtDate
      ];

      await pool.query(
        `INSERT INTO \`${tableName}\` (${colNames.map((c) => `\`${c}\``).join(', ')}) VALUES (${placeholders}) ON DUPLICATE KEY UPDATE ${updateClause}`,
        values
      );

      this._isNew = false;
      this._snapshot = JSON.parse(JSON.stringify(plain));
      return this;
    }
  }

  for (const [fnName, fn] of Object.entries(methods)) {
    MySQLDocument.prototype[fnName] = fn;
  }

  async function fetchAllRows() {
    const pool = getPool();
    const [rows] = await pool.query(`SELECT id, data, createdAt, updatedAt FROM \`${tableName}\``);
    return rows.map((row) => {
      let parsed = {};
      try {
        parsed = typeof row.data === 'string' ? JSON.parse(row.data) : row.data;
      } catch {
        parsed = {};
      }
      if (!parsed._id) parsed._id = row.id;
      if (!parsed.createdAt && row.createdAt) parsed.createdAt = row.createdAt;
      if (!parsed.updatedAt && row.updatedAt) parsed.updatedAt = row.updatedAt;
      return parsed;
    });
  }

  async function populateDocs(docs, populates) {
    if (!populates || populates.length === 0 || docs.length === 0) return docs;

    for (const pop of populates) {
      const targetModelName = refs[pop.path];
      if (!targetModelName) continue;
      const TargetModel = MODEL_REGISTRY.get(targetModelName);
      if (!TargetModel) continue;

      const ids = new Set();
      for (const doc of docs) {
        const val = getByPath(doc, pop.path);
        if (Array.isArray(val)) {
          val.forEach((v) => v && ids.add(String(v._id || v)));
        } else if (val) {
          ids.add(String(val._id || val));
        }
      }

      if (ids.size === 0) continue;
      const targetDocs = await TargetModel.find({ _id: { $in: Array.from(ids) } }).lean();
      const targetMap = new Map(targetDocs.map((td) => [String(td._id), td]));

      for (const doc of docs) {
        const val = getByPath(doc, pop.path);
        if (Array.isArray(val)) {
          const resolved = val
            .map((v) => {
              const found = targetMap.get(String(v?._id || v));
              if (!found) return null;
              return pop.select ? applyProjection(found, pop.select) : found;
            })
            .filter(Boolean);
          setByPath(doc, pop.path, resolved);
        } else if (val) {
          const found = targetMap.get(String(val._id || val));
          if (found) {
            setByPath(doc, pop.path, pop.select ? applyProjection(found, pop.select) : found);
          }
        }
      }
    }
    return docs;
  }

  class Query {
    constructor(filter = {}, isSingle = false) {
      this._filter = filter;
      this._isSingle = isSingle;
      this._sortSpec = null;
      this._limitCount = null;
      this._skipCount = 0;
      this._selectSpec = null;
      this._populates = [];
      this._lean = false;
    }

    sort(spec) {
      this._sortSpec = spec;
      return this;
    }

    limit(n) {
      this._limitCount = Number(n);
      return this;
    }

    skip(n) {
      this._skipCount = Number(n) || 0;
      return this;
    }

    select(spec) {
      this._selectSpec = spec;
      return this;
    }

    populate(path, selectSpec) {
      if (typeof path === 'string') {
        this._populates.push({ path, select: selectSpec || null });
      } else if (path && typeof path === 'object') {
        this._populates.push({ path: path.path, select: path.select || null });
      }
      return this;
    }

    lean() {
      this._lean = true;
      return this;
    }

    async exec() {
      const all = await fetchAllRows();
      let matched = all.filter((d) => matchesFilter(d, this._filter));

      if (this._sortSpec) {
        matched = sortDocs(matched, this._sortSpec);
      }

      if (this._skipCount > 0) {
        matched = matched.slice(this._skipCount);
      }

      if (this._isSingle) {
        matched = matched.slice(0, 1);
      } else if (this._limitCount != null) {
        matched = matched.slice(0, this._limitCount);
      }

      await populateDocs(matched, this._populates);

      if (this._selectSpec) {
        matched = matched.map((d) => applyProjection(d, this._selectSpec));
      }

      const wrapped = this._lean
        ? matched
        : matched.map((d) => new MySQLDocument(d, false));

      if (this._isSingle) {
        return wrapped[0] || null;
      }
      return wrapped;
    }

    then(resolve, reject) {
      return this.exec().then(resolve, reject);
    }

    catch(reject) {
      return this.exec().catch(reject);
    }

    finally(fn) {
      return this.exec().finally(fn);
    }
  }

  class Model extends MySQLDocument {
    static find(filter = {}) {
      return new Query(filter, false);
    }

    static findOne(filter = {}) {
      return new Query(filter, true);
    }

    static findById(id) {
      if (!id) return new Query({ _id: '__none__' }, true);
      return new Query({ _id: String(id) }, true);
    }

    static async create(docOrDocs) {
      if (Array.isArray(docOrDocs)) {
        return Model.insertMany(docOrDocs);
      }
      const instance = new Model(docOrDocs, true);
      await instance.save();
      return instance;
    }

    static async insertMany(docs = []) {
      const created = [];
      for (const item of docs) {
        const instance = new Model(item, true);
        await instance.save();
        created.push(instance);
      }
      return created;
    }

    static async findOneAndUpdate(filter, update, opts = {}) {
      let existing = await Model.findOne(filter);
      if (!existing) {
        if (!opts.upsert) return null;
        const base = {};
        for (const [k, v] of Object.entries(filter || {})) {
          if (!k.startsWith('$') && (typeof v !== 'object' || v === null)) {
            setByPath(base, k, v);
          }
        }
        applyUpdateDoc(base, update, true);
        const created = new Model(base, true);
        await created.save();
        return created;
      }

      const plain = existing.toObject();
      applyUpdateDoc(plain, update, false);
      const updated = new Model(plain, false);
      await updated.save();
      return updated;
    }

    static async findByIdAndUpdate(id, update, opts = {}) {
      if (!id) return null;
      return Model.findOneAndUpdate({ _id: String(id) }, update, opts);
    }

    static async updateMany(filter = {}, update = {}) {
      const matches = await Model.find(filter);
      for (const doc of matches) {
        const plain = doc.toObject();
        applyUpdateDoc(plain, update, false);
        const updated = new Model(plain, false);
        await updated.save();
      }
      return { modifiedCount: matches.length };
    }

    static async findByIdAndDelete(id) {
      if (!id) return null;
      return Model.findOneAndDelete({ _id: String(id) });
    }

    static async findOneAndDelete(filter = {}) {
      const doc = await Model.findOne(filter);
      if (!doc) return null;
      const pool = getPool();
      await pool.query(`DELETE FROM \`${tableName}\` WHERE id = ?`, [String(doc._id)]);
      return doc;
    }

    static async deleteMany(filter = {}) {
      const matches = await Model.find(filter);
      if (matches.length === 0) return { deletedCount: 0 };
      const pool = getPool();
      const ids = matches.map((m) => String(m._id));
      const placeholders = ids.map(() => '?').join(', ');
      await pool.query(`DELETE FROM \`${tableName}\` WHERE id IN (${placeholders})`, ids);
      return { deletedCount: ids.length };
    }

    static async countDocuments(filter = {}) {
      const all = await fetchAllRows();
      return all.filter((d) => matchesFilter(d, filter)).length;
    }
  }

  MODEL_REGISTRY.set(modelName, Model);
  return Model;
}

module.exports = { createModel, genId, MODEL_REGISTRY };
