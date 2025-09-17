class ApiFeatures {
  // query => Tour.find() : tkherj lobjet
  //querystring => req.query
  constructor(query, querystring) {
    this.query = query;
    this.querystring = querystring;
  }

  filtre() {
    const queryobj = { ...this.querystring };
    const exculdesFields = ['sort', 'page', 'limit', 'fields'];
    exculdesFields.forEach((el) => delete queryobj[el]);

    let querystr = JSON.stringify(queryobj);
    querystr = querystr.replace(/\b(gte|lte|lt|gt)\b/g, (m) => `$${m}`);

    this.query.find(JSON.parse(querystr));
    return this;
  }

  sort() {
    if (this.querystring.sort) {
      const sortBy = this.querystring.sort.split(',').join(' ');
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort('-createdat');
    }
    return this;
  }

  //limit
  limit() {
    if (this.querystring.fields) {
      const field = this.querystring.fields.split(',').join(' ');
      // console.log(field);
      this.query = this.query.select(field);
    } else {
      this.query = this.query.select('-__v');
    }
    return this;
  }
  //pagination

  paginate() {
    const pages = this.querystring.page * 1 || 1;
    const limit = this.querystring.limit * 1 || 100;
    const skip = (pages - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);
    return this;
  }
}

module.exports = ApiFeatures;
