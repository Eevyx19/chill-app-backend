const { QueryTypes } = require("sequelize");
const sequelize = require("../config/db");
const AppError = require("../utils/AppError");

//function to find exist genre based on id
const findExistGenre = async (id) => {
    const genre = await sequelize.query(`
            SELECT g.id FROM genres AS g WHERE id = :id
        `,
        {
            replacements: { id },
            type: QueryTypes.SELECT,
            plain: true
        }
    )

    if (!genre) {
        throw new AppError(404, 'Genre tidak ditemukan')
    }

    return genre
}

//function to create genre
const createGenre = async (name) => {

    //create new genre
    const [newGenreId] = await sequelize.query(
        `INSERT INTO genres (name) values (:name)`,
        {
            replacements: { name },
            type: QueryTypes.INSERT,
        }
    )

    //show created genre
    const newGenre = await sequelize.query(
        `SELECT * FROM genres WHERE id = :newGenreId`,
        {
            replacements: { newGenreId },
            type: QueryTypes.SELECT,
            plain: true
        }
    )
    return newGenre
}

//function to update exist genre
const updateGenre = async (genreId, name) => {

    //find genre based on id
    await findExistGenre(genreId)

    //update genre based on id
    await sequelize.query(
        `UPDATE genres SET name = :name WHERE id = :genreId`,
        {
            replacements: { genreId, name },
            type: QueryTypes.UPDATE
        }
    )

    //show updated genre
    const updatedGenre = await sequelize.query(
        `SELECT * FROM genres WHERE id = :genreId`,
        {
            replacements: { genreId },
            type: QueryTypes.SELECT,
            plain: true
        }
    )

    return updatedGenre
}


//function to delete genre
const deleteGenre = async (genreId) => {

    //find genre based on id
    await findExistGenre(genreId)

    //show deleted genre
    const deletedGenre = await sequelize.query(
        `SELECT * FROM genres WHERE id = :genreId`,
        {
            replacements: { genreId },
            type: QueryTypes.SELECT,
            plain: true
        }
    )

    //delete genre that selected
    await sequelize.query(
        `DELETE FROM genres WHERE id = :genreId`,
        {
            replacements: { genreId },
            type: QueryTypes.DELETE
        }
    )

    return deletedGenre
}

module.exports = { createGenre, updateGenre, deleteGenre }